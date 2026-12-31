# Changelog

## 2.0.0 / 2026-12-31

- [breaking] Need `node >= 22` now
- [new] Export `validator` by name. In an ES module of Node.js, `import validator from 'koa-context-validator'` gives an object and not the function, so use `import { validator } from 'koa-context-validator'` there. The default export stays
- [fix] Fix `Cannot redefine property` when `query`, `headers`, or `params` without a router, is validated more than once in a request
- [fix] Let later middleware replace a validated value. Before this version two matching routes failed with `Cannot set property params` when the first one validates `params`

## 1.0.0 / 2021-08-24

- [new] Add TypeScript support
- [breaking] Remove `ref` export. Use `Joi.ref` instead.

## 0.6.0 / 2021-08-18

- [breaking] Support `node >= 12`
- [breaking] Put `joi` into `peerDependencies`

## 0.5.0 / 2020-11-06

- [deps] Need `node>=10` now
- [deps] Update `joi` to v17
- [breaking] Joi types now need to be called with Joi root like `Joi.object()` instead of `object()`

## 0.4.1 / 2017-07-28

- [fix] Fix Joi export

## 0.4.0 / 2017-07-26

- [new] Export `Joi`
- [new] Merge Koa context into Joi context option

## 0.3.0 / 2016-11-30

- [deps] Update `joi` to v10

## 0.2.0 / 2016-08-20

- [changed] Performance improvement

## 0.1.3 / 2016-07-18

- [fix] Use babel-runtime to avoid regeneratorRuntime is not defined

## 0.1.2 / 2016-07-18

- [deps] Update `joi` to v9

## 0.1.1 / 2016-05-25

- [changed] **Removed post-install**

## 0.1.0 / 2016-05-25

- [new] **Basic Implement**
