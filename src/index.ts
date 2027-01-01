import type Koa from 'koa';
import Joi from 'joi';

type InputSchema = {
  query?: Joi.ObjectSchema;
  headers?: Joi.ObjectSchema;
  body?: Joi.ObjectSchema;
  params?: Joi.ObjectSchema;
};

type ValidatorContext<ContextT = Koa.DefaultContext> = ContextT & {
  /**
   * url params
   */
  params?: Record<string, string>;
};

const validator =
  <StateT = Koa.DefaultState, ContextT = Koa.DefaultContext>(
    schema: InputSchema,
    options: Joi.AsyncValidationOptions = {},
  ): Koa.Middleware<StateT, ContextT> =>
  async (
    ctx: Koa.ParameterizedContext<StateT, ValidatorContext<ContextT>>,
    next: Koa.Next,
  ): ReturnType<Koa.Next> => {
    const validateOptions = {
      ...options,
      context: {
        ...ctx,
        ...options.context,
      },
    };

    const promises = Object.entries<Joi.ObjectSchema | undefined>(schema).map(
      async ([key, targetSchema]) => {
        if (!targetSchema) return;

        const source = key === 'params' ? ctx : ctx.request;
        const value: unknown = Reflect.get(source, key);
        const validatedValue: unknown = await targetSchema.validateAsync(
          value,
          validateOptions,
        );

        Object.defineProperty(source, key, {
          value: validatedValue,
          configurable: true,
          writable: true,
        });
      },
    );

    await Promise.all(promises);

    return next();
  };

export { Joi, validator };

export default validator;
