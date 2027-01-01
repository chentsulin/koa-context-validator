import { describe, expect, it } from 'vitest';
import request from 'supertest';
import Koa from 'koa';
import { Router } from '@koa/router';
import bodyParser from 'koa-bodyparser';
import mount from 'koa-mount';
import compose from 'koa-compose';

import defaultExport, { Joi, validator } from '..';

const setup = <StateT = Koa.DefaultState, ContextT = Koa.DefaultContext>(
  middleware: Koa.Middleware<StateT, ContextT>[],
) => {
  const app = new Koa<StateT, ContextT>();

  for (const mw of middleware) {
    app.use(mw);
  }

  return app;
};

describe('should pass when value is valid', () => {
  it('query', async () => {
    let query;

    const app = setup([
      validator({
        query: Joi.object().keys({
          username: Joi.string().required(),
        }),
      }),
      (ctx) => {
        query = ctx.request.query;
      },
    ]);

    await request(app.callback()).get('/').query({
      username: 'Peter',
    });

    expect(query).toEqual({
      username: 'Peter',
    });
  });

  it('body', async () => {
    let body;

    const app = setup([
      bodyParser(),
      validator({
        body: Joi.object().keys({
          username: Joi.string().required(),
          age: Joi.number().required(),
        }),
      }),
      (ctx) => {
        body = ctx.request.body;
      },
    ]);

    await request(app.callback()).post('/').send({
      username: 'Peter',
      age: 18,
    });

    expect(body).toEqual({
      username: 'Peter',
      age: 18,
    });
  });

  it('headers', async () => {
    let headers;

    const app = setup([
      validator({
        headers: Joi.object()
          .keys({
            username: Joi.string().required(),
          })
          .unknown(),
      }),
      (ctx) => {
        headers = ctx.request.headers;
      },
    ]);

    await request(app.callback()).get('/').set('username', 'Peter');

    expect(headers).toHaveProperty('username', 'Peter');
  });
});

describe('should throw when value is invalid', () => {
  it('query', async () => {
    let error;

    const app = setup([
      async (_, next) => {
        try {
          await next();
        } catch (err) {
          error = err;
        }
      },
      validator({
        query: Joi.object().keys({
          username: Joi.string().required(),
        }),
      }),
    ]);

    await request(app.callback()).get('/');

    expect(error).toHaveProperty('name', 'ValidationError');
    expect(error).toHaveProperty('message', '"username" is required');
  });

  it('body', async () => {
    let error;

    const app = setup([
      async (_, next) => {
        try {
          await next();
        } catch (err) {
          error = err;
        }
      },
      bodyParser(),
      validator({
        body: Joi.object().keys({
          username: Joi.string().required(),
        }),
      }),
    ]);

    await request(app.callback()).post('/');

    expect(error).toHaveProperty('name', 'ValidationError');
    expect(error).toHaveProperty('message', '"username" is required');
  });

  it('headers', async () => {
    let error;

    const app = setup([
      async (_, next) => {
        try {
          await next();
        } catch (err) {
          error = err;
        }
      },
      validator({
        headers: Joi.object()
          .keys({
            username: Joi.string().required(),
          })
          .unknown(),
      }),
    ]);

    await request(app.callback()).get('/');

    expect(error).toHaveProperty('name', 'ValidationError');
    expect(error).toHaveProperty('message', '"username" is required');
  });
});

describe('stripUnknown', () => {
  it('should pass only valid value when stripUnknown is true', async () => {
    let body;

    const app = setup([
      bodyParser(),
      validator(
        {
          body: Joi.object().keys({
            username: Joi.string().required(),
            age: Joi.number().required(),
          }),
        },
        { stripUnknown: true },
      ),
      (ctx) => {
        body = ctx.request.body;
      },
    ]);

    await request(app.callback()).post('/').send({
      username: 'Peter',
      age: 18,
      isActive: true,
    });

    expect(body).toEqual({
      username: 'Peter',
      age: 18,
    });
  });
});

describe('context', () => {
  it('should merge Koa context into context option', async () => {
    let body;

    const app = setup<
      Koa.DefaultState,
      Koa.DefaultContext & { defaultAge: number }
    >([
      async (ctx, next) => {
        ctx.defaultAge = 42;
        await next();
      },
      bodyParser(),
      validator<Koa.DefaultState, Koa.DefaultContext & { defaultAge: number }>(
        {
          body: Joi.object().keys({
            username: Joi.string().default(Joi.ref('$defaultUsername')),
            age: Joi.number().default(Joi.ref('$defaultAge')),
          }),
        },
        {
          context: { defaultUsername: 'anonymous' },
        },
      ),
      (ctx) => {
        body = ctx.request.body;
      },
    ]);

    await request(app.callback()).post('/').send({});

    expect(body).toEqual({
      username: 'anonymous',
      age: 42,
    });
  });
});

describe('koa-mount', () => {
  it('should work together', async () => {
    let error;

    const app = setup([
      async (_, next) => {
        try {
          await next();
        } catch (err) {
          error = err;
        }
      },
      mount(
        '/api',
        validator({
          query: Joi.object().keys({
            username: Joi.string().required(),
          }),
        }),
      ),
    ]);

    await request(app.callback()).get('/api');

    expect(error).toHaveProperty('name', 'ValidationError');
    expect(error).toHaveProperty('message', '"username" is required');
  });
});

describe('koa-compose', () => {
  it('should work together', async () => {
    let body;

    const app = setup([
      compose([
        validator({
          query: Joi.object().keys({
            username: Joi.string().required(),
          }),
        }),
        async (ctx) => {
          body = ctx.request.query;
        },
      ]),
    ]);

    await request(app.callback()).get('/').query({
      username: 'Peter',
    });

    expect(body).toEqual({
      username: 'Peter',
    });
  });
});

describe('@koa/router', () => {
  it('should work with routing', async () => {
    let body;

    const router = new Router();
    router.get(
      '/api',
      validator({
        query: Joi.object().keys({
          username: Joi.string().required(),
        }),
      }),
      async (ctx) => {
        body = ctx.request.query;
      },
    );

    const app = setup([router.middleware()]);

    await request(app.callback()).get('/api').query({
      username: 'Peter',
    });

    expect(body).toEqual({
      username: 'Peter',
    });
  });

  describe('params', () => {
    it('should pass when value is valid', async () => {
      let params;

      const router = new Router();
      router.get(
        '/api/:username',
        validator({
          params: Joi.object().keys({
            username: Joi.string().required(),
          }),
        }),
        async (ctx) => {
          params = ctx.params;
        },
      );

      const app = setup([router.middleware()]);

      await request(app.callback()).get('/api/Peter');

      expect(params).toEqual({
        username: 'Peter',
      });
    });

    it('should throw when value is invalid', async () => {
      const router = new Router();
      router.get(
        '/api/:username',
        validator({
          params: Joi.object().keys({
            username: Joi.string().min(1).max(4).required(),
          }),
        }),
        async (ctx) => {
          ctx.body = ctx.params;
        },
      );

      let error;
      const app = setup([
        async (_, next) => {
          try {
            await next();
          } catch (err) {
            error = err;
          }
        },
        router.middleware(),
      ]);

      await request(app.callback()).get('/api/Peter');

      expect(error).toHaveProperty('name', 'ValidationError');
      expect(error).toHaveProperty(
        'message',
        '"username" length must be less than or equal to 4 characters long',
      );
    });
  });
});

it('should have the same function as named and default export', () => {
  expect(defaultExport).toBe(validator);
});

describe('more than one validator', () => {
  const schema = Joi.object().keys({ id: Joi.number().required() }).unknown();

  it.each(['query', 'headers', 'body'] as const)(
    'should validate %s twice',
    async (key) => {
      let value;

      const app = setup([
        bodyParser(),
        validator({ [key]: schema }),
        validator({ [key]: schema }),
        (ctx) => {
          value = ctx.request[key];
        },
      ]);

      await request(app.callback())
        .post('/')
        .query({ id: '1' })
        .set('id', '1')
        .send({ id: '1' });

      expect(value).toHaveProperty('id', 1);
    },
  );

  it('should let a later middleware replace the validated body', async () => {
    let body;

    const app = setup([
      bodyParser(),
      validator({ body: schema }),
      async (ctx, next) => {
        ctx.request.body = { id: 2 };
        await next();
      },
      (ctx) => {
        body = ctx.request.body;
      },
    ]);

    await request(app.callback()).post('/').send({ id: '1' });

    expect(body).toEqual({ id: 2 });
  });

  it('should work when two routes match', async () => {
    let params;

    const router = new Router();
    router.get('/api/:id', validator({ params: schema }), (_, next) => next());
    router.get('/api/:id', validator({ params: schema }), (ctx) => {
      params = ctx.params;
    });

    const app = setup([router.middleware()]);

    await request(app.callback()).get('/api/1');

    expect(params).toEqual({ id: 1 });
  });
});

it('should skip a key whose schema is undefined', async () => {
  let query;

  const schema = Object.fromEntries([['query', undefined]]);

  const app = setup([
    validator(schema),
    (ctx) => {
      query = ctx.request.query;
    },
  ]);

  await request(app.callback()).get('/').query({ username: 'Peter' });

  expect(query).toEqual({ username: 'Peter' });
});

it.each([
  ['query', 'headers'],
  ['headers', 'query'],
] as const)(
  'should report the first invalid key when no validation is asynchronous, %s before %s',
  async (first, second) => {
    let error;

    const app = setup([
      async (_, next) => {
        try {
          await next();
        } catch (err) {
          error = err;
        }
      },
      validator({
        [first]: Joi.object({ one: Joi.required() }).unknown(),
        [second]: Joi.object({ two: Joi.required() }).unknown(),
      }),
    ]);

    await request(app.callback()).get('/');

    expect(error).toHaveProperty('message', '"one" is required');
  },
);
