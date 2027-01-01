import { fileURLToPath } from 'node:url';

import { includeIgnoreFile } from 'eslint/config';
import { createTypeScriptImportResolver } from 'eslint-import-resolver-typescript';
import eslintPlugin from '@vitest/eslint-plugin';
import eslintPluginImportX from 'eslint-plugin-import-x';
import eslintPluginN from 'eslint-plugin-n';
import eslintPluginPromise from 'eslint-plugin-promise';
import eslintPluginUnicorn from 'eslint-plugin-unicorn';
import typescriptEslint from 'typescript-eslint';

const refined = {
  "linterOptions": {
    // A disable comment that no longer hides any error is itself an error. Left in place, an old
    // `eslint-disable` keeps sitting on that line and hides the next real problem that appears
    // there.
    "reportUnusedDisableDirectives": "error"
  },
  "languageOptions": {
    // Rules such as explicit-timer-delay only report a call when they know that the name is the
    // global function, and ESLint knows no globals of the browser or of Node by itself.
    "globals": { "setInterval": "readonly", "setTimeout": "readonly" },

    "parserOptions": {
      // Turns on the rules that need type information, such as no-floating-promises,
      // no-misused-promises and await-thenable. A linter that only reads syntax cannot find these
      // bugs, and tsc does not report them either: a forgotten `await` passes type checking and
      // fails when the code runs.
      "projectService": true
    }
  },
  "settings": {
    // Without it, the rules that look across files, such as no-cycle, skip every TypeScript file
    // and report nothing.
    "import-x/extensions": [".ts", ".tsx", ".cts", ".mts", ".js", ".jsx", ".cjs", ".mjs"]
  },
  "rules": {
    // When the overloads of one function are scattered through a file, some of them are easy to
    // miss. A reader then believes they have seen every signature when they have not.
    "@typescript-eslint/adjacent-overload-signatures": "error",

    // `T[]` and `Array<T>` mean the same, so this is only for consistency. `T[]` is shorter, it is
    // the form the TypeScript handbook teaches first, and nested arrays are easier to read:
    // `T[][]` instead of `Array<Array<T>>`. When the type of the items is long, give it a name.
    "@typescript-eslint/array-type": "error",

    // `await` on something that is not a promise does nothing. It usually means you awaited the
    // wrong thing: `await load` instead of `await load()`, or a function that you assumed was
    // async.
    "@typescript-eslint/await-thenable": "error",

    // `@ts-ignore` and `@ts-nocheck` hide every error on a line or in a file, including errors that
    // are introduced later. You can still use `@ts-expect-error`, but it must come with a
    // description.
    "@typescript-eslint/ban-ts-comment": "error",

    // TSLint is gone, so a `tslint:disable` comment does nothing now. A leftover one makes it look
    // like a check is running when it is not.
    "@typescript-eslint/ban-tslint-comment": "error",

    // This is only for consistency. A getter that just returns a literal is a readonly field
    // written the long way.
    "@typescript-eslint/class-literal-property-style": "error",

    // Off because a method that does not use `this` is often written that way because an interface
    // or a base class requires it. The rule would force you to make those methods `static` or to
    // disable the rule for them.
    "@typescript-eslint/class-methods-use-this": "off",

    // This is only for consistency. Type arguments go on the constructor, as in `new Map<string,
    // number>()`, so you write them once there and not on the annotation.
    "@typescript-eslint/consistent-generic-constructors": "error",

    // This is only for consistency. The same type is written as `Record<string, T>` and not as `{
    // [key: string]: T }`.
    "@typescript-eslint/consistent-indexed-object-style": "error",

    // Off because `noImplicitReturns` in tsc already reports a path that ends without a `return`.
    // This rule also reports a plain `return;` next to one with a value, and that is how an effect
    // of React leaves early when it has nothing to clean up. By default tsc does not check `.js`
    // files; turn on `checkJs` to get the check there.
    "@typescript-eslint/consistent-return": "off",

    // Type assertions are always written with `as` and never as `<T>value`, because that form is
    // easy to confuse with generics and JSX.
    "@typescript-eslint/consistent-type-assertions": "error",

    // Off because it is only a style choice between `interface` and `type` for object shapes.
    "@typescript-eslint/consistent-type-definitions": "off",

    // Types are re-exported with `export type`. A compiler that works on one file at a time then
    // knows it can erase the export. `verbatimModuleSyntax` makes tsc require the same thing.
    "@typescript-eslint/consistent-type-exports": "error",

    // Types are imported with a `type` modifier so that the import can be erased.
    // `verbatimModuleSyntax` makes tsc require the same thing. The fixer adds the modifier inline,
    // as in `import { type A, b }`. An import that contains only types must then be written as
    // `import type`, which typescript/no-import-type-side-effects requires.
    "@typescript-eslint/consistent-type-imports": ["error", { "fixStyle": "inline-type-imports" }],

    // If a parameter with a default comes before a required one, the only way to use the default is
    // to pass `undefined` explicitly.
    "@typescript-eslint/default-param-last": "error",

    // `item["name"]` hides a property from the rename and search tools that work with `item.name`.
    // A key that comes from an index signature, such as `process.env.HOME`, is written with a dot
    // as well, because `noPropertyAccessFromIndexSignature` is off. Only a name that cannot follow
    // a dot, such as `headers["content-type"]`, keeps its brackets.
    "@typescript-eslint/dot-notation": "error",

    // Off because return types are inferred. Requiring one on every function adds noise to every
    // callback and does not add a check.
    "@typescript-eslint/explicit-function-return-type": "off",

    // Class members are public unless they say otherwise. Writing `public` is therefore noise, and
    // it hides the modifiers that matter, `private` and `protected`.
    "@typescript-eslint/explicit-member-accessibility": ["error", { "accessibility": "no-public" }],

    // Off because it requires explicit types on everything you export, and inference already
    // produces those types. A library that needs them for fast declaration output should turn on
    // `isolatedDeclarations` instead.
    "@typescript-eslint/explicit-module-boundary-types": "off",

    // Off because forcing an initial value defeats TypeScript's check for variables that are used
    // before they are assigned. A dummy initial value hides the path where you forgot to assign.
    "@typescript-eslint/init-declarations": "off",

    // With a long list of positional parameters, you can swap two arguments of the same type and
    // get no error. An options object names each one at the call site.
    "@typescript-eslint/max-params": "error",

    // Members are declared as properties, `run: () => void`, and not as methods, `run(): void`.
    // Method signatures are compared bivariantly even under `strictFunctionTypes`. An
    // implementation with a narrower parameter type is therefore accepted, and then it fails when
    // the code runs.
    "@typescript-eslint/method-signature-style": "error",

    // Off because it only reports `new Array(a, b)`, where a literal is just shorter. The
    // misleading form is `new Array(3)`, which creates three holes instead of `[3]`. That form is
    // reported by unicorn/no-new-array, which is on by default.
    "@typescript-eslint/no-array-constructor": "off",

    // `delete items[1]` leaves a hole in the array and the length stays the same. Use `splice`,
    // which removes the element.
    "@typescript-eslint/no-array-delete": "error",

    // Converting an object that has no `toString` of its own to a string gives `"[object Object]"`.
    // That text then ends up in a message, a key or a URL.
    "@typescript-eslint/no-base-to-string": "error",

    // `a! == b` looks like `a !== b` but means the opposite.
    "@typescript-eslint/no-confusing-non-null-assertion": "error",

    // Off because it reports a void expression used as a value, which is mainly the arrow shorthand
    // `() => log(value)`. That shorthand is everywhere and does no harm.
    "@typescript-eslint/no-confusing-void-expression": "off",

    // A deprecated API will be removed, and its notice usually names a safer replacement. This is a
    // warning and not an error because it can appear when a dependency is upgraded, without any
    // change to this code. You should be able to see that, but it should not block unrelated work.
    "@typescript-eslint/no-deprecated": "warn",

    // When two class members have the same name, the later one replaces the earlier one without
    // telling you. tsc reports this too, but only in .ts files.
    "@typescript-eslint/no-dupe-class-members": "error",

    // Two enum members with the same value cannot be told apart when the code runs. Enums cannot be
    // declared here (`erasableSyntaxOnly`), so this only matters for ambient enums, or if that
    // option is relaxed.
    "@typescript-eslint/no-duplicate-enum-values": "error",

    // `A | A` is a copy-paste mistake. One of the two was meant to be a different type.
    "@typescript-eslint/no-duplicate-type-constituents": "error",

    // `delete record[key]` with a computed key means you are using the object as a map. A `Map` has
    // `delete` built in, and its keys cannot collide with inherited properties.
    "@typescript-eslint/no-dynamic-delete": "error",

    // An empty function is usually code you have not finished. Empty arrow functions and empty
    // methods are still allowed. They are the usual way to write a no-op callback or an
    // implementation of an interface that does nothing.
    "@typescript-eslint/no-empty-function": ["error", { "allow": ["arrowFunctions", "methods"] }],

    // `{}` does not mean an empty object. It accepts every non-nullish value, including strings and
    // numbers.
    "@typescript-eslint/no-empty-object-type": "error",

    // `any` turns off checking for everything it touches, and it spreads through assignments and
    // return values without telling you. When you do not know the type, use `unknown`: it also
    // holds any value, but TypeScript makes you check what it is before you use it.
    "@typescript-eslint/no-explicit-any": "error",

    // In `value!!.name`, the second `!` has no effect.
    "@typescript-eslint/no-extra-non-null-assertion": "error",

    // A class with only static members, or with no members at all, is a namespace in disguise.
    // Plain exported functions say the same thing with less machinery.
    "@typescript-eslint/no-extraneous-class": "error",

    // A promise that is neither awaited nor handled runs on its own. The code after it continues
    // before the promise finishes. Its rejection is also unhandled, and that terminates a Node
    // process.
    "@typescript-eslint/no-floating-promises": "error",

    // `for...in` over an array gives you the indices as strings, plus any inherited enumerable
    // keys. It does not give you the values.
    "@typescript-eslint/no-for-in-array": "error",

    // Off because it reports type operations that resolve to `{}`, such as `Omit<Data, keyof
    // Data>`. In generic helper types that result is often correct, so the rule would flag working
    // code.
    "@typescript-eslint/no-generated-empty-object-type": "off",

    // A string passed to `setTimeout` or `setInterval` is run like `eval`. Because this rule uses
    // types, it also catches a string that arrives through a variable.
    "@typescript-eslint/no-implied-eval": "error",

    // When every specifier of an import is an inline type, as in `import { type A } from "./a.js"`,
    // the import is emitted under `verbatimModuleSyntax` as `import {} from "./a.js"`. The module
    // is then loaded at runtime for nothing, which runs its side effects and can close an import
    // cycle. `import type { A }` is erased completely, so type-only imports must use that form.
    "@typescript-eslint/no-import-type-side-effects": "error",

    // `const count: number = 0` repeats what the initializer already says. The annotation is noise,
    // and it can go out of date when the value changes.
    "@typescript-eslint/no-inferrable-types": "error",

    // Off because it reports `void` outside return positions, including unions such as
    // `Promise<void> | void`. That union is the accurate type for a callback that may or may not be
    // async.
    "@typescript-eslint/no-invalid-void-type": "off",

    // Off because it is too noisy to be useful. It flags every index, status code and percentage,
    // and it pushes you to add constants whose names tell you nothing.
    "@typescript-eslint/no-magic-numbers": "off",

    // `void` in front of something that is already void does nothing. It usually means that the
    // promise you meant to discard is not there.
    "@typescript-eslint/no-meaningless-void-operator": "error",

    // Off because a return type may be wider than the code on purpose, to leave room for a later
    // change. After an `as`, the annotation can also be more accurate than the type TypeScript
    // infers.
    "@typescript-eslint/no-misleading-return-type": "off",

    // `new()` in a class and `constructor()` in an interface do not declare constructors. They
    // declare ordinary methods with those names.
    "@typescript-eslint/no-misused-new": "error",

    // A promise in a place that expects a plain value is a bug. For example, `if (promise)` is
    // always true. You can still pass an async function as a callback argument or a JSX attribute,
    // because that is the normal way to write an event handler.
    "@typescript-eslint/no-misused-promises": [
      "error",
      { "checksVoidReturn": { "arguments": false, "attributes": false } }
    ],

    // Spreading a promise, a function, a Map or a class instance into an object gives you an empty
    // copy or a copy without its prototype, and nothing warns you. Spreading a string splits it by
    // code unit.
    "@typescript-eslint/no-misused-spread": "error",

    // An enum that mixes number and string members behaves inconsistently, because only the numeric
    // members get a reverse mapping. Enums cannot be declared here (`erasableSyntaxOnly`), so this
    // only matters for ambient enums, or if that option is relaxed.
    "@typescript-eslint/no-mixed-enums": "error",

    // Off because `erasableSyntaxOnly` already rejects namespaces that produce runtime code. What
    // is left is `declare namespace`, which is the standard way to type globals and augment
    // modules.
    "@typescript-eslint/no-namespace": "off",

    // `user.name! ?? fallback` first claims that the name is not null, and then handles the case
    // where it is null.
    "@typescript-eslint/no-non-null-asserted-nullish-coalescing": "error",

    // `item?.name!` uses an assertion to remove the `undefined` that `?.` has just added, so the
    // chain no longer protects anything.
    "@typescript-eslint/no-non-null-asserted-optional-chain": "error",

    // `value!` tells the compiler that a value is not null, without checking it. When you are
    // wrong, the code fails at runtime, in exactly the place the type system was supposed to
    // protect. The temptation is strongest under `noUncheckedIndexedAccess`, and that is where a
    // real check belongs.
    "@typescript-eslint/no-non-null-assertion": "error",

    // Off because it rejects the pattern used here in place of enums, which `erasableSyntaxOnly`
    // bans: a `const X = {...} as const` next to a `type X = ...` with the same name. TypeScript
    // keeps types and values in separate namespaces, so sharing a name is legal. This rule does not
    // know that and reports a redeclaration. Its `ignoreDeclarationMerge` option does not cover
    // this case. You lose nothing by turning it off, because tsc already reports real
    // redeclarations.
    "@typescript-eslint/no-redeclare": "off",

    // In `string | any` or `"a" | string`, one member swallows the other, so the type is not what
    // it looks like.
    "@typescript-eslint/no-redundant-type-constituents": "error",

    // `require()` does not exist in an ES module. Its return value is also not typed the way an
    // import is.
    "@typescript-eslint/no-require-imports": "error",

    // Off because it does nothing without a list of banned types, and there are no types to ban
    // here.
    "@typescript-eslint/no-restricted-types": "off",

    // An inner variable with the same name as an outer one hides the outer one, so it is easy to
    // read or update the wrong variable. `_` is allowed because it is a throwaway name.
    "@typescript-eslint/no-shadow": ["error", { "allow": ["_"] }],

    // `const self = this` is a workaround from the days before arrow functions. Arrow functions
    // keep `this` on their own.
    "@typescript-eslint/no-this-alias": "error",

    // On a boolean, `flag === true` is the same as `flag`. The comparison makes readers think the
    // value could be something else.
    "@typescript-eslint/no-unnecessary-boolean-literal-compare": "error",

    // If the types say a condition is always true or always false, either it is dead code or the
    // types are wrong. Either way you need to look at it. For loops, only a literal such as `while
    // (true)` is accepted as a constant condition.
    "@typescript-eslint/no-unnecessary-condition": [
      "error",
      { "allowConstantLoopConditions": "only-allowed-literals" }
    ],

    // A parameter property is assigned automatically, so assigning it again in the constructor is
    // redundant. Parameter properties are already banned here by `erasableSyntaxOnly`, so this rule
    // only matters if you relax that option.
    "@typescript-eslint/no-unnecessary-parameter-property-assignment": "error",

    // Inside a namespace or an enum, you do not need the `Name.` prefix to reach its own members.
    "@typescript-eslint/no-unnecessary-qualifier": "error",

    // `` `${text}` `` around a value that is already a string is the same as plain `text`.
    "@typescript-eslint/no-unnecessary-template-expression": "error",

    // Off because the compiler checks an annotation, so it hides nothing, unlike an `as`. In `const
    // response: Response = await load()` it reports a changed type right there and not where the
    // value is used. A literal that repeats its type is already reported by no-inferrable-types.
    "@typescript-eslint/no-unnecessary-type-annotations": "off",

    // A type argument that equals the parameter's default adds nothing, and it goes out of date if
    // the default changes.
    "@typescript-eslint/no-unnecessary-type-arguments": "error",

    // An `as` or `!` that does not change the type is noise today and a hidden override tomorrow.
    // When the underlying type changes, the assertion hides the error that should appear.
    "@typescript-eslint/no-unnecessary-type-assertion": "error",

    // `<T extends unknown>` and `<T extends any>` do not constrain anything.
    "@typescript-eslint/no-unnecessary-type-constraint": "error",

    // `String(text)` on a string, or `+count` on a number, does nothing. It also makes readers
    // think the value could be another type.
    "@typescript-eslint/no-unnecessary-type-conversion": "error",

    // A type parameter that is used only once does not connect anything to anything. In a signature
    // like `get<T>(): T`, it is an unchecked cast that the caller picks.
    "@typescript-eslint/no-unnecessary-type-parameters": "error",

    // When you pass an `any` value to a typed parameter, you skip the check that the parameter's
    // type was declared for. JavaScript files are left out, because they have no place to write the
    // type.
    "@typescript-eslint/no-unsafe-argument": "error",

    // When you assign an `any` value to a variable or property, the value gets past the declared
    // type, or the variable becomes `any` too. The usual sources are `JSON.parse` and libraries
    // without types. JavaScript files are left out, because they have no place to write the type.
    "@typescript-eslint/no-unsafe-assignment": "error",

    // A call on an `any` value is not checked at all. Nothing checks that it can be called, what
    // arguments it gets, or what it returns. JavaScript files are left out, because they have no
    // place to write the type.
    "@typescript-eslint/no-unsafe-call": "error",

    // Off because it reports a plain object used where a class instance is expected. Structural
    // typing allows that on purpose, and test doubles and object literals depend on it.
    "@typescript-eslint/no-unsafe-class-instance-assignment": "off",

    // An interface and a class with the same name are merged. TypeScript then assumes the
    // interface's members exist on instances, even though the class never initializes them.
    "@typescript-eslint/no-unsafe-declaration-merging": "error",

    // If you assign a raw number or string where an enum is expected, you bypass the enum and can
    // end up with a value that is not one of its members. This also applies to enums imported from
    // libraries.
    "@typescript-eslint/no-unsafe-enum-assignment": "error",

    // Comparing an enum with a raw number or string ties your code to the member's current value,
    // and the code breaks when that value changes. This also applies to enums imported from
    // libraries.
    "@typescript-eslint/no-unsafe-enum-comparison": "error",

    // The `Function` type accepts anything that can be called, checks none of the arguments, and
    // returns `any`.
    "@typescript-eslint/no-unsafe-function-type": "error",

    // Reading a property of an `any` value gives you `any`, so a misspelled property name is never
    // reported. JavaScript files are left out, because they have no place to write the type.
    "@typescript-eslint/no-unsafe-member-access": "error",

    // Off because it also reports a `default` branch that is there on purpose, such as `throw new
    // TypeError(value)` after every case is handled. That branch protects you from data that does
    // not match the types.
    "@typescript-eslint/no-unsafe-never": "off",

    // Returning an `any` value from a typed function passes it on to every caller, and each of them
    // believes it has the declared type. JavaScript files are left out, because they have no place
    // to write the type.
    "@typescript-eslint/no-unsafe-return": "error",

    // An `as` to a narrower type claims something that nothing has checked, as in `JSON.parse(text)
    // as User`. From then on the claim is trusted, and the code fails wherever the value is finally
    // used.
    "@typescript-eslint/no-unsafe-type-assertion": "error",

    // `-value` on something that is not a number or a bigint gives you `NaN` or a conversion you
    // did not intend.
    "@typescript-eslint/no-unsafe-unary-minus": "error",

    // A statement that computes a value and then throws it away, such as `a === b;` or
    // `obj.method;`, means you forgot a call or an assignment.
    "@typescript-eslint/no-unused-expressions": "error",

    // A private member that is never read, whether it is written `#name` or marked `private`, is
    // dead code. If it is not, the code that should use it is missing. A member that is only ever
    // assigned counts as never read.
    "@typescript-eslint/no-unused-private-class-members": "error",

    // An unused variable, import or parameter is dead code, or a sign that you used the wrong
    // variable somewhere. tsc does not report it here because `noUnusedLocals` is not set.
    "@typescript-eslint/no-unused-vars": "error",

    // Reading a `let`, `const` or class before its declaration throws if that line runs first. A
    // hoisted function works, but the code reads backwards. Type references are exempt because
    // types have no order at runtime.
    "@typescript-eslint/no-use-before-define": [
      "error",
      {
        "functions": true,
        "classes": true,
        "variables": true,
        "ignoreTypeReferences": true,
        "allowNamedExports": false
      }
    ],

    // An empty constructor, or one that only passes its arguments on to `super`, does what the
    // language already does for you.
    "@typescript-eslint/no-useless-constructor": "error",

    // If the type of a parameter or destructured property can never be `undefined`, its default is
    // never used. Either the default or the type is wrong.
    "@typescript-eslint/no-useless-default-assignment": "error",

    // `export {}` does nothing in a file that already has an import or an export.
    "@typescript-eslint/no-useless-empty-export": "error",

    // As types, `String`, `Number` and `Boolean` mean the wrapper objects, not the primitives, and
    // `Object` accepts almost anything. The lowercase names are the ones you meant.
    "@typescript-eslint/no-wrapper-object-types": "error",

    // This rule reports an `as` cast that is used only to remove null or undefined, and suggests
    // `!` instead. Because no-non-null-assertion is on as well, neither form passes. You have to
    // narrow the value with a real check.
    "@typescript-eslint/non-nullable-type-assertion-style": "error",

    // A thrown value that is not an Error has no stack trace, and it breaks handlers that check
    // `instanceof Error`. Because this rule uses types, it also catches a non-Error value that
    // arrives through a variable.
    "@typescript-eslint/only-throw-error": "error",

    // Off because `erasableSyntaxOnly` already rejects parameter properties, so there is nothing
    // left to configure.
    "@typescript-eslint/parameter-properties": "off",

    // `"a" as "a"` writes the literal twice, and the two copies can drift apart. With `as const`
    // that cannot happen.
    "@typescript-eslint/prefer-as-const": "error",

    // Off because unicorn/prefer-at already reports `items[items.length - 1]`, and
    // `items.slice(-1)[0]` as well. What this rule adds is `items[items.length - n]`, where
    // `items.at(-n)` gives the first item when `n` is 0.
    "@typescript-eslint/prefer-at": "off",

    // Off because it is only about style: `const { a } = obj` or `const a = obj.a`.
    "@typescript-eslint/prefer-destructuring": "off",

    // Members without an explicit value are numbered by position, so inserting one renumbers the
    // rest without telling you. Enums cannot be declared here (`erasableSyntaxOnly`), so this only
    // matters for ambient enums or if you relax that option.
    "@typescript-eslint/prefer-enum-initializers": "error",

    // `items.filter(test)[0]` builds the whole filtered array just to read one element. `find`
    // stops at the first match.
    "@typescript-eslint/prefer-find": "error",

    // An index loop that uses the index only to read the element is a `for...of` loop with an
    // off-by-one error waiting to happen.
    "@typescript-eslint/prefer-for-of": "error",

    // An interface that contains only a call signature is a function type written the long way.
    "@typescript-eslint/prefer-function-type": "error",

    // `indexOf(item) !== -1` can be written as `includes(item)`, which says what you mean and also
    // finds `NaN`.
    "@typescript-eslint/prefer-includes": "error",

    // A computed enum member hides its value from readers and from the compiler's checks. Enums
    // cannot be declared here (`erasableSyntaxOnly`), so this only matters for ambient enums or if
    // you relax that option.
    "@typescript-eslint/prefer-literal-enum-member": "error",

    // `module Name {}` is the old way to write `namespace Name {}`, and it is easy to mistake for
    // an ES module.
    "@typescript-eslint/prefer-namespace-keyword": "error",

    // `||` falls back on every falsy value, while `??` falls back only on null and undefined, so
    // `||` can throw away a valid value. Strings, numbers, bigints and booleans are not checked,
    // because falling back on `""`, `0`, `0n` or `false` is often exactly what you want. Conditions
    // are not checked either, because only truthiness matters there.
    "@typescript-eslint/prefer-nullish-coalescing": [
      "error",
      {
        "ignoreConditionalTests": true,
        "ignorePrimitives": { "bigint": true, "boolean": true, "number": true, "string": true }
      }
    ],

    // Off because it rewrites `item && item.name` as `item?.name`. The two give different results
    // when `item` is falsy but not nullish (`0`, `""`, `false`), so the suggestion is not always a
    // safe replacement.
    "@typescript-eslint/prefer-optional-chain": "off",

    // A rejection that is not an Error has no stack trace, and it breaks handlers that check
    // `instanceof Error`. Because this rule uses types, it also catches a non-Error value that
    // arrives through a variable.
    "@typescript-eslint/prefer-promise-reject-errors": "error",

    // A private member that is never assigned again should say so with `readonly`. Then an
    // assignment added later by mistake is a compile error, and a reader knows the value is fixed
    // after the constructor.
    "@typescript-eslint/prefer-readonly": "error",

    // Off because it requires every parameter type to be deeply readonly. Most library types are
    // not, so you cannot satisfy it in practice.
    "@typescript-eslint/prefer-readonly-parameter-types": "off",

    // `reduce(fn, [] as string[])` asserts the type of the initial value, and an assertion can lie.
    // With `reduce<string[]>(fn, [])`, the type is checked.
    "@typescript-eslint/prefer-reduce-type-parameter": "error",

    // Off because it is only about style. It chooses between `text.match(pattern)` and
    // `pattern.exec(text)` for a non-global pattern.
    "@typescript-eslint/prefer-regexp-exec": "off",

    // A method that returns `this` but declares the class name as its return type loses the
    // subclass type. Chained calls on a subclass then stop compiling.
    "@typescript-eslint/prefer-return-this-type": "error",

    // `text[0] === "a"` and `text.indexOf("a") === 0` both mean `text.startsWith("a")`. The method
    // says what you mean and does not depend on index arithmetic.
    "@typescript-eslint/prefer-string-starts-ends-with": "error",

    // A function that returns a promise and is not `async` can fail in two ways: it can throw
    // before it returns, and the promise can reject. A caller that only handles the rejection
    // misses the throw. With `async`, every failure is a rejection. Arrow functions are not
    // checked, because a callback such as `(draft) => save(draft)` only passes a promise along.
    "@typescript-eslint/promise-function-async": ["error", { "checkArrowFunctions": false }],

    // If a getter returns a type that its own setter does not accept, `item.value = item.value`
    // fails to type-check. You also cannot copy the property, or read it and write the same value
    // back.
    "@typescript-eslint/related-getter-setter-pairs": "error",

    // `sort()` and `toSorted()` without a compare function compare the elements as strings, so
    // `[10, 9, 1]` becomes `[1, 10, 9]`. An array of strings is not reported, because that is the
    // order you want there.
    "@typescript-eslint/require-array-sort-compare": "error",

    // Off because an `async` function with no `await` is often written that way on purpose. It
    // satisfies an interface that expects a promise, and it turns a synchronous throw into a
    // rejection.
    "@typescript-eslint/require-await": "off",

    // Off because it asks you to export every type that an exported function mentions, down to the
    // props of a component. Each export is one more name that others can depend on, and a tool that
    // looks for unused exports then reports it.
    "@typescript-eslint/require-types-exports": "off",

    // `<` and `>` turn an object or an array into text before they compare it. `{ price: 5 } < {
    // price: 9 }` compares `"[object Object]"` with itself, and `[10] < [9]` is true because `"10"`
    // sorts before `"9"`. Compare the field you mean. A `Date` is fine, because it compares as a
    // number.
    "@typescript-eslint/restrict-comparison-operands": "error",

    // `+` on mixed types joins strings instead of adding numbers. For example, `1 + "1"` is `"11"`,
    // and `"Total: " + undefined` is `"Total: undefined"`. Both sides must be numbers, or both
    // strings. To put a value into text, use a template string.
    "@typescript-eslint/restrict-plus-operands": [
      "error",
      {
        "allowAny": false,
        "allowBoolean": false,
        "allowNullish": false,
        "allowNumberAndString": false,
        "allowRegExp": false
      }
    ],

    // If you put an object, `null` or `undefined` into a template string, the output contains
    // `"[object Object]"`, `"null"` or `"undefined"`. `never` is allowed because it appears in the
    // error message of an exhaustiveness check.
    "@typescript-eslint/restrict-template-expressions": ["error", { "allowNever": true }],

    // Inside `try`, `return promise` without `await` leaves the block before the promise settles.
    // Its rejection then skips the `catch`, and `finally` runs too early. Only these cases are
    // reported, and everywhere else you can write it either way.
    "@typescript-eslint/return-await": ["error", "error-handling-correctness-only"],

    // `if (!product.stock)` on a `number | undefined` is true for a missing value and for `0`. This
    // reports a condition on a value that can be missing and can also be falsy in another way.
    // Write the case you mean, such as `product.stock === undefined`. A plain `string` or `number`,
    // and an object that may be missing, are not reported. Neither is a `boolean | undefined`, as
    // in `if (user?.active)`, where missing nearly always means the same as `false`, nor a `string
    // | undefined`, as in `if (user.nickname)`, where an empty string nearly always means the same
    // as a missing one.
    "@typescript-eslint/strict-boolean-expressions": [
      "error",
      { "allowNullableBoolean": true, "allowNullableString": true }
    ],

    // Off because it reports every function that returns a value where a void callback is expected,
    // such as `items.forEach((item) => seen.add(item))`. TypeScript allows that on purpose, and
    // nearly every caller ignores the value. A few do not: `act` of React waits for a promise that
    // its callback returns. The rule cannot tell those apart, so most of its reports are about code
    // that works.
    "@typescript-eslint/strict-void-return": "off",

    // A switch over a union must handle every member. When you add a member, every switch that
    // forgot it is reported. A `default` branch counts as handling the rest.
    "@typescript-eslint/switch-exhaustiveness-check": [
      "error",
      { "considerDefaultExhaustiveForUnions": true }
    ],

    // `/// <reference path=... />` is older than imports and goes around module resolution. An
    // import does the same job and is checked.
    "@typescript-eslint/triple-slash-reference": "error",

    // `const run = service.run` detaches the method from its object, so `this` is `undefined` when
    // you call it.
    "@typescript-eslint/unbound-method": "error",

    // Two overloads that differ only in the type of one parameter can be one signature with a
    // union. Fewer overloads means fewer to keep in sync.
    "@typescript-eslint/unified-signatures": "error",

    // Anything can be thrown, not only an `Error`. In `.catch((err: Error) => err.message)` nothing
    // checks that type, and `err.message` is `undefined` when a string was thrown. Write `err:
    // unknown`, as `strict` already does for `try`/`catch`, and check the value before you use it.
    "@typescript-eslint/use-unknown-in-catch-callback-variable": "error",

    // A property with a setter but no getter can be written, but reading it back gives `undefined`.
    "accessor-pairs": "error",

    // If a callback for `map`, `filter`, `reduce` or `some` forgets to return, that element becomes
    // `undefined` without telling you.
    "array-callback-return": "error",

    // Off because it is only about style. `() => x` and `() => { return x; }` behave the same.
    "arrow-body-style": "off",

    // A `var` used outside the block where it was declared works only because of hoisting, and it
    // looks like a bug to anyone reading the code.
    "block-scoped-var": "error",

    // Off because it is only about style. It checks the case of a comment's first letter.
    "capitalized-comments": "off",

    // This limits the number of independent paths through a function. Above the limit, a function
    // is hard to review and hard to test completely.
    "complexity": "error",

    // A subclass that does not call `super()` throws when you create an instance. tsc reports a
    // constructor with no `super()` at all. This rule also reports one that calls it only on some
    // paths, such as inside an `if`.
    "constructor-super": "error",

    // Off because it is only about style. Any formatter re-indents every statement, so a body
    // without braces can never look like it covers more than one statement.
    "curly": "off",

    // Off because requiring `default` works against an exhaustive `switch` over a union type.
    // Without a `default`, a `switch` that returns from every case gets a tsc error as soon as you
    // add a new member, because the function no longer returns on every path. With a `default`, the
    // new member falls into it and you get no error at all.
    "default-case": "off",

    // A `default` in the middle of a `switch` makes it easy to misread the order in which the cases
    // fall through.
    "default-case-last": "error",

    // `==` converts its operands before it compares them, so `"" == 0` and `"0" == false` are both
    // `true`. The `"smart"` option keeps the one useful case, `== null`, which matches both `null`
    // and `undefined`.
    "eqeqeq": ["error", "smart"],

    // A loop whose counter moves away from its end condition never stops.
    "for-direction": "error",

    // `const save = function load() {}` puts `load` in stack traces and `save` everywhere else, so
    // the two names point at different things. A named function expression should carry the name it
    // is assigned to.
    "func-name-matching": "error",

    // Off because it is only about style. Engines infer a name for anonymous function expressions.
    "func-names": "off",

    // Off because it is only about style. It is a choice between function declarations and function
    // expressions.
    "func-style": "off",

    // A getter with no `return` always gives `undefined`. tsc reports this too, but only in .ts
    // files.
    "getter-return": "error",

    // Off because it is only about style. It checks whether a getter and its setter sit next to
    // each other.
    "grouped-accessor-pairs": "off",

    // `for...in` also walks inherited enumerable properties, so a loop without a filter can process
    // keys that do not belong to the object itself. Skip those keys with `Object.hasOwn`, or loop
    // over `Object.keys` instead.
    "guard-for-in": "error",

    // Off because it does nothing without a list of banned names, and there are no names to ban.
    "id-denylist": "off",

    // A one-letter name says nothing about what it holds. The exceptions are well-known
    // conventions: `_` for an unused value, `$`, `a`/`b` in comparators, `i` for an index and
    // `x`/`y` for coordinates. Type parameters are not checked, because `K` for a key and `V` for a
    // value are conventions too.
    "id-length": ["error", { "exceptions": ["_", "$", "a", "b", "i", "x", "y"] }],

    // Off because it does nothing without a naming pattern, and no pattern fits every project.
    "id-match": "off",

    // Off because neither setting fits the other rules here. "prefer-top-level" forbids `import {
    // type A, b }`, the form the fixer of typescript/consistent-type-imports writes.
    // "prefer-inline" rewrites a type-only `import type { A }` to `import { type A }`, which under
    // `verbatimModuleSyntax` is emitted as `import {} from "..."` and loads the module at runtime.
    // typescript/no-import-type-side-effects reports that form.
    "import-x/consistent-type-specifier-style": "off",

    // Off because it checks that a default import has a matching default export, and tsc already
    // does that with full type information. By default tsc does not check `.js` files, but there an
    // ES module that imports a missing default export fails as soon as it is loaded.
    "import-x/default": "off",

    // A name that is exported twice, or that comes from two `export *` statements, is ambiguous.
    // tsc reports this too, but only in .ts files.
    "import-x/export": "error",

    // Off because it is only about style: where the exports sit in a file.
    "import-x/exports-last": "off",

    // Off because whether an import needs its file extension depends on what resolves it, and tsc
    // knows that. With `module: nodenext` it requires the extension on every relative import. A
    // bundler finds the file without one.
    "import-x/extensions": "off",

    // Off because it is only about style. Imports are hoisted and run first wherever you write
    // them.
    "import-x/first": "off",

    // Off because it is only about style: one export statement or several.
    "import-x/group-exports": "off",

    // Off because any limit on imports per file is arbitrary. A module whose job is to wire other
    // modules together has many imports for a good reason.
    "import-x/max-dependencies": "off",

    // Off because it checks that a named import exists in the target module, and tsc already does
    // that. By default tsc does not check `.js` files, but there an ES module that imports a
    // missing name fails as soon as it is loaded.
    "import-x/named": "off",

    // Off because it checks member access on `import * as ns`, and tsc already does that. By
    // default tsc does not check `.js` files, so there a missing member is `undefined` without a
    // word; turn on `checkJs` to have it reported.
    "import-x/namespace": "off",

    // Off because it is only about style: a blank line after the imports.
    "import-x/newline-after-import": "off",

    // An import that uses an absolute filesystem path only resolves on the machine where it was
    // written.
    "import-x/no-absolute-path": "error",

    // The AMD calls `define` and `require` do not exist in a package that uses ES modules.
    "import-x/no-amd": "error",

    // Off because unicorn/no-anonymous-default-export covers the cases that matter, which are
    // anonymous functions and classes, and it leaves plain values alone.
    "import-x/no-anonymous-default-export": "off",

    // These presets expect ES modules (`"type": "module"`). There, `require` and `module.exports`
    // are not defined, so using them throws when the code runs.
    "import-x/no-commonjs": "error",

    // In a circular import, one module runs before the other has finished, so it reads bindings
    // that are not initialized yet. Whether it fails depends on which file happens to be imported
    // first.
    "import-x/no-cycle": "error",

    // Off because this config requires neither default exports nor named exports. This rule and
    // import/prefer-default-export contradict each other, so both are off.
    "import-x/no-default-export": "off",

    // Two imports of the same module should be a single statement. That way, everything a file
    // takes from that module is in one place. `considerQueryString` leaves `./logo.svg?raw` beside
    // `./logo.svg?url` alone, because a bundler such as Vite loads something else for each.
    "import-x/no-duplicates": ["error", { "considerQueryString": true }],

    // When you call `require(name)` with a computed name, the type checker, a bundler and this
    // linter cannot follow it.
    "import-x/no-dynamic-require": "error",

    // `import {} from "x"` imports nothing by name. It is either a leftover or a side-effect import
    // in disguise.
    "import-x/no-empty-named-blocks": "error",

    // An exported `let` can change after you import it, and every file that imports it sees the new
    // value. Nothing where you import it shows that the binding is not a constant.
    "import-x/no-mutable-exports": "error",

    // When `foo` is also a named export of the module, `import foo from "./foo.js"` usually means
    // you wanted the named one. You get the default export instead.
    "import-x/no-named-as-default": "error",

    // Off because it reports `lib.member` on a default import when `member` is also a named export.
    // That shape is common and correct when you import a CommonJS package from ESM, so the rule
    // mostly reports working code.
    "import-x/no-named-as-default-member": "off",

    // `import { default as foo }` is just `import foo` written the long way.
    "import-x/no-named-default": "error",

    // Off because it bans named exports, and named exports are the form that tools can check and
    // rename reliably.
    "import-x/no-named-export": "off",

    // Off because it is only about style. `import * as ns` is the natural way to use a module as a
    // namespace.
    "import-x/no-namespace": "off",

    // Off because it bans Node built-in modules, and code that runs in Node needs them. A browser
    // project has such code as well, in its build scripts and config files.
    "import-x/no-nodejs-modules": "off",

    // Off because it bans `../` imports, and that only suits a project whose folders are strictly
    // layered.
    "import-x/no-relative-parent-imports": "off",

    // A module that imports itself is always a mistake. It usually comes from a wrong path that an
    // auto-import wrote.
    "import-x/no-self-import": "error",

    // Off because it bans side-effect imports such as `import "./polyfill.js"`. They are
    // legitimate, and `noUncheckedSideEffectImports` already makes sure they resolve.
    "import-x/no-unassigned-import": "off",

    // `import x from "loader!./file"` works only under webpack. Loaders belong in the bundler
    // config.
    "import-x/no-webpack-loader-syntax": "error",

    // Off because it requires a default export from any module that has a single export. As
    // import/no-default-export explains, this config requires neither style.
    "import-x/prefer-default-export": "off",

    // Off because it reports files that could be parsed as either a script or a module, and
    // `moduleDetection: force` already treats every file as a module.
    "import-x/unambiguous": "off",

    // `a = a ?? b` writes the target twice, and the two copies can drift apart when one is renamed
    // or when the target is a long member chain. `a ??= b` writes it once.
    "logical-assignment-operators": "error",

    // Off because it is only about style. A small helper class next to the class that uses it is
    // fine.
    "max-classes-per-file": "off",

    // Deeply nested blocks make the reader keep every enclosing condition in mind. Early returns or
    // a helper function remove the nesting.
    "max-depth": "error",

    // Off because line count is a poor measure of difficulty. complexity, max-depth and
    // max-statements limit what makes code hard to follow.
    "max-lines": "off",

    // Off because line count is a poor measure of difficulty. complexity, max-depth and
    // max-statements limit what makes code hard to follow.
    "max-lines-per-function": "off",

    // Callbacks nested inside callbacks hide control flow and error handling in the same way deep
    // blocks do.
    "max-nested-callbacks": ["error", { "max": 5 }],

    // A function with many statements is usually doing several jobs. The limit pushes you to move
    // them into named helper functions.
    "max-statements": "error",

    // The code after a call to `callback(...)` keeps running. Without a `return`, the function
    // usually goes on and calls it a second time. `next`, which the rule also looks for by
    // default, is left out: middleware of Koa and Hono goes on after `await next()` on purpose, and
    // a `return` there would skip the code that follows.
    "n/callback-return": ["error", ["callback", "cb"]],

    // Off because it only chooses between `module.exports` and `exports`. Both are CommonJS, and
    // import/no-commonjs already bans that.
    "n/exports-style": "off",

    // Off because it is about where `require()` may be called, and import/no-commonjs already bans
    // `require()` everywhere.
    "n/global-require": "off",

    // An error-first callback that never checks its `err` parameter carries on as if the operation
    // had succeeded.
    "n/handle-callback-err": "error",

    // `exports = value` only points a local variable at something else, so the module exports
    // nothing and no error says so. import/no-commonjs does not report this form.
    "n/no-exports-assign": "error",

    // Off because it is about how `require()` declarations are grouped, and import/no-commonjs
    // already bans `require()`.
    "n/no-mixed-requires": "off",

    // `new require('thing')` calls `require` itself with `new`, so you get the module and not an
    // instance of the class in it. import/no-commonjs and typescript/no-require-imports do not
    // report this form.
    "n/no-new-require": "error",

    // Off because it is about joining strings with `__dirname` and `__filename`, and neither of
    // them exists in an ES module.
    "n/no-path-concat": "off",

    // Off because it bans `process.env` everywhere, including the one configuration module that is
    // the right place to read it.
    "n/no-process-env": "off",

    // Off because it bans `readFileSync` and the other blocking calls. They are wrong in a server's
    // request path but perfectly fine in a script or at startup, and the rule cannot tell the two
    // apart.
    "n/no-sync": "off",

    // Off because it bans top-level `await`, which is what the entry point of an application is
    // expected to use. Whether a library should avoid it is up to the project.
    "n/no-top-level-await": "off",

    // Off because the rule guesses from capitalization whether something is a constructor. The type
    // checker knows for certain, and it rejects `new` on something that is not a constructor and a
    // class called without `new`. By default tsc does not check `.js` files, but there both
    // mistakes throw as soon as the line runs, unless `new` is used on an ordinary function.
    "new-cap": "off",

    // `alert`, `confirm` and `prompt` block the page until they are dismissed, and they are almost
    // always left over from debugging.
    "no-alert": "error",

    // An error thrown inside an `async` executor is lost. The promise never rejects and stays
    // pending forever. Make the surrounding function `async` and `await` in it. `new Promise` is
    // only needed to wrap a callback.
    "no-async-promise-executor": "error",

    // Off because an `await` inside a loop is often intended: steps that must run in order, rate
    // limits, or pagination where each call needs the previous result. The rule cannot tell those
    // apart from a missed `Promise.all`.
    "no-await-in-loop": "off",

    // Off because bitwise operators have real uses, such as flags, masks and hashing. The typo this
    // rule looks for is `&` or `|` written in place of `&&` or `||`, and on booleans that is
    // already a type error in TypeScript. By default tsc does not check `.js` files, so nothing
    // reports the typo there.
    "no-bitwise": "off",

    // `arguments.caller` and `arguments.callee` throw in strict mode, and every module runs in
    // strict mode.
    "no-caller": "error",

    // A `let` or `const` declared directly in a `case` is in scope for the whole `switch`, but it
    // is only initialized if that case runs. Another case can therefore reach it before it is
    // initialized and throw.
    "no-case-declarations": "error",

    // Reassigning a class name replaces the class for all the code that runs afterwards. tsc
    // reports this too, but only in .ts files.
    "no-class-assign": "error",

    // `x === -0` is also `true` for `+0`, so it does not test what it says. `Object.is(x, -0)`
    // does.
    "no-compare-neg-zero": "error",

    // `if (a = b)` is almost always a typo for `===`.
    "no-cond-assign": "error",

    // `console.log` is nearly always left over from debugging. `info`, `warn` and `error` are still
    // allowed for output that is meant to be there.
    "no-console": ["error", { "allow": ["info", "warn", "error"] }],

    // Assigning to a `const` throws when the code runs. tsc reports this too, but only in .ts
    // files.
    "no-const-assign": "error",

    // This catches comparisons and logical expressions whose result can never change, such as `x
    // === {}` (always `false`) or `a + b ?? c` (never uses `c`). They are usually mistakes with
    // operator precedence.
    "no-constant-binary-expression": "error",

    // A constant test such as `if (true)` means there is a dead branch or code left over from
    // debugging.
    "no-constant-condition": "error",

    // An object returned from a constructor replaces the instance being built, which surprises
    // everyone who calls `new`.
    "no-constructor-return": "error",

    // Off because it is only about style. `continue` is a plain early exit from one iteration.
    "no-continue": "off",

    // Control characters in a regular expression are almost always a mistaken escape.
    "no-control-regex": "error",

    // A `debugger` statement left in the code pauses the program for anyone who runs it with
    // developer tools open.
    "no-debugger": "error",

    // `delete` on a variable never deletes it, and in strict mode it is a syntax error.
    "no-delete-var": "error",

    // A regular expression that starts with `=`, such as `/=foo/`, looks like the `/=` operator.
    "no-div-regex": "error",

    // When a condition appears twice in an else-if chain, the second branch can never run, because
    // the first one already took that case. This is usually a copy-paste mistake.
    "no-dupe-else-if": "error",

    // When the same key appears twice, the later one wins without telling you. tsc reports this
    // too, but only in .ts files.
    "no-dupe-keys": "error",

    // When two `case` labels are identical, the second one can never run.
    "no-duplicate-case": "error",

    // Off because this is covered by import/no-duplicates. With both on, every duplicate import is
    // reported twice.
    "no-duplicate-imports": "off",

    // An `else` after a `return` adds a level of nesting for no reason.
    "no-else-return": "error",

    // An empty block is usually code you have not finished. An empty `catch` is still allowed, as
    // the way to ignore an error on purpose.
    "no-empty": ["error", { "allowEmptyCatch": true }],

    // In a regular expression, `[]` matches no character at all, so the whole pattern can never
    // match.
    "no-empty-character-class": "error",

    // `const {} = value` declares nothing. It is usually a typo for a default value, `= {}`.
    "no-empty-pattern": "error",

    // An empty `static {}` block does nothing. It is something an edit left behind.
    "no-empty-static-block": "error",

    // Off because it contradicts eqeqeq, whose "smart" setting allows `== null` on purpose.
    "no-eq-null": "off",

    // `eval` runs any string as code. That is an injection risk, and neither the type checker nor
    // any other tool can see that code.
    "no-eval": "error",

    // If you overwrite the `catch` parameter, you lose the original error.
    "no-ex-assign": "error",

    // Adding to a built-in prototype changes how all code in the process behaves, including
    // libraries. It can also clash with a method that the standard adds later.
    "no-extend-native": "error",

    // `.bind()` on a function that never uses `this` does nothing. It suggests that whoever wrote
    // it misunderstood something.
    "no-extra-bind": "error",

    // `!!x` or `Boolean(x)` inside a condition does nothing, because a condition already converts
    // its value to a boolean.
    "no-extra-boolean-cast": "error",

    // When there is only one enclosing loop, a label on it adds nothing to `break` or `continue`.
    "no-extra-label": "error",

    // A `case` with code in it that does not end with `break` or `return` runs straight into the
    // next one. The compiler option `noFallthroughCasesInSwitch` reports the same in TypeScript,
    // but by default tsc does not check `.js` files, and this rule does.
    "no-fallthrough": "error",

    // Assigning a new value to a function declaration replaces the function for every later call.
    // tsc reports this too, but only in .ts files.
    "no-func-assign": "error",

    // Assigning to a built-in global such as `undefined` or `Object` breaks everything that depends
    // on it.
    "no-global-assign": "error",

    // `!!x`, `+x` and `"" + x` hide a type conversion. `Boolean(x)`, `Number(x)` and `String(x)`
    // say what you mean.
    "no-implicit-coercion": "error",

    // Off because it guards against top-level declarations in scripts becoming globals, and that
    // cannot happen here. Every file here is a module (`moduleDetection: force`), and top-level
    // declarations in a module are local.
    "no-implicit-globals": "off",

    // An import is a read-only binding, so assigning to one throws an error. tsc reports this too,
    // but only in .ts files.
    "no-import-assign": "error",

    // Off because it is only about style: where a comment sits relative to the code.
    "no-inline-comments": "off",

    // A `function` declared inside a block is hoisted out of the block, and how that happens
    // differs between strict and sloppy code. By default the rule allows it in strict code.
    "no-inner-declarations": ["error", "functions", { "blockScopedFunctions": "disallow" }],

    // `new RegExp("[")` throws when the code runs. This rule reports it before you run anything.
    "no-invalid-regexp": "error",

    // Invisible, non-standard whitespace usually gets in when you paste something. It can change
    // how the code is parsed or what a string contains, and your editor does not show it.
    "no-irregular-whitespace": "error",

    // `__iterator__` is an obsolete engine extension. It never worked in any other engine.
    "no-iterator": "error",

    // A label with the same name as a variable in scope makes both harder to read.
    "no-label-var": "error",

    // Off because labels are rare, and in the one place where they do appear, leaving nested loops,
    // they are the clearest tool. Labels that are unused or unnecessary are still reported by
    // no-unused-labels and no-extra-label.
    "no-labels": "off",

    // A bare `{ }` block with no `let` or `const` inside does nothing. It is often what remains
    // after you delete an `if` or a loop.
    "no-lone-blocks": "error",

    // An `if` that is the only thing inside an `else` block is just an `else if` with one more
    // level of nesting.
    "no-lonely-if": "error",

    // A function created in a loop may capture a variable that the loop changes. It then sees the
    // final value, not the value from its own iteration. Copy the value into a `const` inside the
    // loop: each iteration gets its own copy.
    "no-loop-func": "error",

    // A number literal that cannot be stored exactly is rounded without telling you. For example,
    // `9007199254740993` becomes `9007199254740992`.
    "no-loss-of-precision": "error",

    // Some characters are made of several code points, such as an emoji with a modifier or a letter
    // with a combining mark. A character class that contains one of them matches the parts
    // separately.
    "no-misleading-character-class": "error",

    // `a = b = c` hides the fact that two variables change at once. In a declaration, it also
    // declares only the first one.
    "no-multi-assign": "error",

    // A string that you continue with a backslash breaks as soon as anything follows the backslash.
    // A template literal does not have this trap.
    "no-multi-str": "error",

    // Off because this is covered by unicorn/no-negated-condition, which is an extended version of
    // the same rule.
    "no-negated-condition": "off",

    // Off because it is only about style. A chained ternary can be the clearest way to pick one of
    // several values.
    "no-nested-ternary": "off",

    // `new Thing()` with the result thrown away means the constructor is being used only for its
    // side effects.
    "no-new": "error",

    // Off because typescript/no-implied-eval reports the same `new Function(...)`, together with
    // the other ways of running a string as code.
    "no-new-func": "off",

    // `new Symbol()` and `new BigInt()` both throw an error. tsc reports this too, but only in .ts
    // files.
    "no-new-native-nonconstructor": "error",

    // `new String`, `new Number` and `new Boolean` create objects, not primitives. For example,
    // `new Boolean(false)` is truthy, and `typeof` gives "object" for it.
    "no-new-wrappers": "error",

    // `\8` and `\9` in a string are legacy quirks. They mean nothing more than "8" and "9". In a
    // module the parser rejects them before this rule runs, so the rule only reports in a CommonJS
    // file, such as a `.cjs` file.
    "no-nonoctal-decimal-escape": "error",

    // `Math()`, `JSON()` and `Reflect()` are not functions, so calling them throws. tsc reports
    // this too, but only in .ts files.
    "no-obj-calls": "error",

    // `new Object()` does the same thing as `{}` and only takes longer to write.
    "no-object-constructor": "error",

    // Once you reassign a parameter, its name no longer means the value the caller passed in. Code
    // further down the function cannot tell which of the two it has.
    "no-param-reassign": "error",

    // Off because it is only about style: `i++` or `i += 1`.
    "no-plusplus": "off",

    // Off because nearly everything it reports works as meant, such as the one-line sleep, `new
    // Promise((resolve) => setTimeout(resolve, ms))`, or `new Promise((resolve) =>
    // waiting.push(resolve))`. An arrow function with a concise body returns a value there that
    // nobody reads. The price is that a `return 5` where `resolve(5)` was meant is not reported.
    "no-promise-executor-return": "off",

    // `__proto__` is deprecated. Use `Object.getPrototypeOf` and `Object.setPrototypeOf`, which are
    // the supported way.
    "no-proto": "error",

    // `obj.hasOwnProperty(key)` throws on an object that has no prototype, and gives a wrong answer
    // on an object that has its own `hasOwnProperty` key. Parsed input can produce both kinds of
    // object. `Object.hasOwn(obj, key)` gives the right answer for both.
    "no-prototype-builtins": "error",

    // Several spaces in a row in a regular expression are hard to count. `/a {3}b/` tells you how
    // many there are.
    "no-regex-spaces": "error",

    // Off because it does nothing without a list of banned export names, and there are none to ban
    // here.
    "no-restricted-exports": "off",

    // Off because it does nothing without a list of banned globals, and there are none to ban here.
    "no-restricted-globals": "off",

    // Off because it does nothing without a list of banned modules, and there are none to ban here.
    "no-restricted-imports": "off",

    // Off because it does nothing without a list of banned properties, and there are none to ban
    // here.
    "no-restricted-properties": "off",

    // `return a = b` is either a `===` that you mistyped or a side effect hidden inside a `return`.
    "no-return-assign": "error",

    // A `javascript:` URL is `eval` under a different name.
    "no-script-url": "error",

    // `a = a` does nothing. It is usually a typo, and you meant another variable.
    "no-self-assign": "error",

    // `x === x` is `true` for every value except `NaN`. It is either a typo or an obscure way to
    // test for `NaN`, and `Number.isNaN` says that directly.
    "no-self-compare": "error",

    // The comma operator evaluates its left side and then throws the result away. That is rarely
    // what you meant.
    "no-sequences": "error",

    // A value that a setter returns is ignored. tsc reports this too, but only in .ts files.
    "no-setter-return": "error",

    // If you name a variable `undefined`, `NaN`, `Infinity`, `eval` or `arguments`, you change what
    // that name means inside that scope.
    "no-shadow-restricted-names": "error",

    // `[1, , 3]` has a hole in it, usually because of a stray comma. `forEach` and `map` skip
    // holes.
    "no-sparse-arrays": "error",

    // `"${name}"` in ordinary quotes is printed exactly as written. You forgot the backticks.
    "no-template-curly-in-string": "error",

    // Off because it is only about style. The conditional operator is ordinary JavaScript.
    "no-ternary": "off",

    // If you use `this` before `super()`, the code throws. tsc reports this too, but only in .ts
    // files.
    "no-this-before-super": "error",

    // If you throw a value that is not an `Error`, it has no stack trace, and handlers that check
    // `instanceof Error` do not work on it.
    "no-throw-literal": "error",

    // A `let` that you read but never assign is always `undefined`. You forgot the assignment.
    "no-unassigned-vars": "error",

    // Off because tsc already resolves every name, and it knows all the types and globals. By
    // default tsc does not check `.js` files, so a mistyped name there goes unnoticed, but this
    // rule cannot be turned on for you: it needs `env` to know globals such as `process`, and
    // `extends` does not carry `env`. To check your `.js` files, set both in your own config, or
    // turn on `checkJs`.
    "no-undef": "off",

    // Off because it bans the `undefined` identifier, and strict TypeScript needs it all the time
    // for optional values. Tampering with it is covered by no-shadow-restricted-names and
    // no-global-assign.
    "no-undefined": "off",

    // A leading or trailing underscore suggests that a name is private, but the language does not
    // enforce that. `#private` does. Members of `this` and `super` and destructured names are still
    // allowed, because code outside this file often decides those names.
    "no-underscore-dangle": [
      "error",
      {
        "allowAfterThis": true,
        "allowAfterSuper": true,
        "allowAfterThisConstructor": true,
        "allowInArrayDestructuring": true,
        "allowInObjectDestructuring": true
      }
    ],

    // A line that starts with `(`, `[` or a template literal continues the previous statement. It
    // does not start a new one.
    "no-unexpected-multiline": "error",

    // If nothing in the loop body changes the variables in the loop condition, the loop either runs
    // forever or does not run at all.
    "no-unmodified-loop-condition": "error",

    // `x ? true : false` is the same as `Boolean(x)`, and `x ? x : y` is the same as `x || y`.
    "no-unneeded-ternary": "error",

    // Code after a `return` or a `throw` never runs, so either it is left over or the `return` is
    // in the wrong place. The compiler option `allowUnreachableCode` reports the same in
    // TypeScript, but by default tsc does not check `.js` files, and this rule does.
    "no-unreachable": "error",

    // A loop whose body always ends in a `return`, `break` or `throw` runs at most once. It is
    // either an `if` written as a loop, or the exit is missing a condition around it.
    "no-unreachable-loop": "error",

    // A `return` or `throw` in `finally` replaces the result of `try` and `catch`, and swallows any
    // error they threw.
    "no-unsafe-finally": "error",

    // `!key in obj` negates the key, not the whole test. tsc reports this too, but only in .ts
    // files.
    "no-unsafe-negation": "error",

    // `(a?.b)()` and `[...a?.b]` throw when the chain short-circuits to `undefined`.
    "no-unsafe-optional-chaining": "error",

    // A label that nothing jumps to is usually an object literal that was written as a block. tsc
    // reports this too, but only in .ts files.
    "no-unused-labels": "error",

    // A value that is overwritten or goes out of scope before anything reads it was computed for
    // nothing. It usually means you assigned to the wrong variable or forgot to use the value.
    "no-useless-assignment": "error",

    // A backreference to a group that has had no chance to match yet, as in `/(a)|\1/`, always
    // matches the empty string.
    "no-useless-backreference": "error",

    // `fn.call(undefined, x)` does the same as `fn(x)` and is only longer.
    "no-useless-call": "error",

    // A `catch` that only rethrows the error does nothing useful. It only hides the fact that you
    // could remove the `try`.
    "no-useless-catch": "error",

    // `{ ["a"]: 1 }` is the same as `{ a: 1 }`.
    "no-useless-computed-key": "error",

    // Off because `unicorn/no-useless-concat` reports the same and can fix it.
    "no-useless-concat": "off",

    // An escape that does nothing, such as `"\d"` in a string, is often a regex escape that lost a
    // backslash, so it now means something else.
    "no-useless-escape": "error",

    // In an import, an export or a destructuring, `{ a: a }` means exactly the same as `{ a }`.
    "no-useless-rename": "error",

    // A `return` with no value at the very end of a function has no effect.
    "no-useless-return": "error",

    // `var` is scoped to the whole function and is hoisted. You can read it before it is assigned,
    // and it leaks out of the block it is written in. `let` and `const` do neither.
    "no-var": "error",

    // Outside of the statement form, `void` only makes a value harder to read, as in `void 0`. The
    // statement form is still allowed, because typescript/no-floating-promises asks you to use it
    // to mark a promise that you leave unawaited on purpose.
    "no-void": ["error", { "allowAsStatement": true }],

    // Off because it reports TODO and FIXME comments. Whether you may commit those is a question of
    // workflow, not of safety.
    "no-warning-comments": "off",

    // Inside `with`, what a name refers to depends on an object at runtime. In a module the parser
    // rejects it before this rule runs, so the rule only reports in a CommonJS file, such as a
    // `.cjs` file.
    "no-with": "error",

    // `{ name: name }` writes the name twice, so a reader has to check that the two sides match. `{
    // name }` writes it once, so the two can never differ.
    "object-shorthand": "error",

    // Off because it is only about style: one declaration per variable, or one per scope.
    "one-var": "off",

    // Off because it is only about style: `x += 1` or `x = x + 1`.
    "operator-assignment": "off",

    // A callback written with `function` gets its own `this`. By the time it runs, that `this` is
    // `undefined` or the wrong object. An arrow function keeps the `this` of the code around it.
    "prefer-arrow-callback": "error",

    // A `let` that is never reassigned should be `const`, so that readers know it cannot change.
    // `ignoreReadBeforeAssign` leaves alone a variable that a function reads before its only
    // assignment. To make that variable `const` you would have to move the declaration below the
    // function, and no-use-before-define forbids that.
    "prefer-const": ["error", { "ignoreReadBeforeAssign": true }],

    // `**` is easier to read than `Math.pow`. It also works on BigInt values, where `Math.pow`
    // throws.
    "prefer-exponentiation-operator": "error",

    // `found[2]` starts pointing at the wrong group as soon as someone adds another group in front
    // of it, and nothing tells you. `found.groups.month` keeps working and says what it holds. When
    // you never read the group, as in `/^(cat|dog)$/`, write `(?:cat|dog)` instead of making up a
    // name.
    "prefer-named-capture-group": "error",

    // `0b111` is checked when the file is parsed. `parseInt("111", 2)` is only parsed when the code
    // runs, and a typo makes it return `NaN`.
    "prefer-numeric-literals": "error",

    // `Object.hasOwn(obj, key)` replaces `Object.prototype.hasOwnProperty.call(obj, key)`. It is
    // just as safe, and it is hard to get wrong.
    "prefer-object-has-own": "error",

    // `Object.assign({}, defaults, options)` builds a new object, and `{ ...defaults, ...options }`
    // says so directly. Leave the `{}` out by mistake and the call changes `defaults`.
    "prefer-object-spread": "error",

    // In `new RegExp("\\d+")` you have to double every backslash, and the pattern is only checked
    // when the code runs. A regex literal is checked when the file is parsed.
    "prefer-regex-literals": "error",

    // `arguments` is not a real array, has no type, and does not exist in arrow functions.
    // `...args` has none of these problems.
    "prefer-rest-params": "error",

    // `fn(...args)` replaces `fn.apply(thisArg, args)`. The older form makes you repeat `thisArg`
    // by hand, and you have to get it right.
    "prefer-spread": "error",

    // `"Total: " + price` becomes `` `Total: ${price}` ``. In a template string every value is
    // checked by typescript/restrict-template-expressions, and `+` with mixed types is not allowed
    // at all (typescript/restrict-plus-operands).
    "prefer-template": "error",

    // If you throw a new error from a `catch` without `{ cause: error }`, the original error and
    // its stack trace are lost.
    "preserve-caught-error": "error",

    // A `then` callback that returns nothing hands `undefined` to the next step. If it started a
    // promise, nothing waits for that promise any more.
    "promise/always-return": "error",

    // Off because it bans `new Promise` completely, and that is the only way to turn a timer or a
    // callback API into a promise.
    "promise/avoid-new": "off",

    // Off because typescript/no-floating-promises does this better. It uses types to find every
    // unhandled promise, not only the chains that end in `then`.
    "promise/catch-or-return": "off",

    // A callback you call inside `then` runs as part of the promise chain. If it throws, the chain
    // swallows the error, and a `catch` further down may call the callback a second time.
    "promise/no-callback-in-promise": "error",

    // Off because `unicorn/no-multiple-promise-resolver-calls` reports the same, and a `resolve`
    // that a loop calls again as well.
    "promise/no-multiple-resolved": "off",

    // A `then` inside a `then` brings back the nested callbacks that promises were meant to get rid
    // of, and it is easy to leave the inner chain's errors unhandled. Return the inner promise to
    // keep the chain flat.
    "promise/no-nesting": "error",

    // `new Promise.resolve(value)` throws a TypeError, because the static methods are not
    // constructors.
    "promise/no-new-statics": "error",

    // Starting a promise inside an error-first callback mixes two ways of reporting failure. The
    // promise's rejection usually ends up handled by neither.
    "promise/no-promise-in-callback": "error",

    // A value returned from a `finally` callback is thrown away. The `return` looks as if it
    // changes the result, but it does not.
    "promise/no-return-in-finally": "error",

    // Inside `then`, a returned value is already wrapped in a promise and a thrown error already
    // rejects. `return Promise.resolve(value)` and `return Promise.reject(error)` do the same thing
    // with one promise too many.
    "promise/no-return-wrap": "error",

    // The two parameters of the executor are told apart by position only. If you name them anything
    // other than `resolve` and `reject`, or swap the two, it becomes easy to call the wrong one.
    "promise/param-names": "error",

    // Off because it reports every function with a parameter named `callback` or `cb`, and every
    // error-first callback passed to one. Event handlers and the Node APIs that only accept
    // callbacks cannot be rewritten with `await`.
    "promise/prefer-await-to-callbacks": "off",

    // Off because it bans `catch` and `finally` together with `then`. That includes
    // `main().catch(...)`, which an entry point needs when it does not use top-level `await`.
    "promise/prefer-await-to-then": "off",

    // Off because it also reports `result.then(undefined, onError)` on a `PromiseLike`, which has
    // no `catch`. `unicorn/prefer-then-catch` checks the type. It leaves out that form on a real
    // promise too, where it does the same as `catch`.
    "promise/prefer-catch": "off",

    // Methods such as `Promise.done` come from old promise libraries. The built-in `Promise` does
    // not have them, even when a type declaration says it does.
    "promise/spec-only": "error",

    // `Promise.all()` with no argument, or `Promise.resolve(a, b)` with one too many, is a mistake
    // you only notice when the code runs, as a rejection or a lost value. tsc reports this too, but
    // only in .ts files.
    "promise/valid-params": "error",

    // Always tell `parseInt` which base to use. Without one, it guesses from the string, so
    // `parseInt("0x10")` is 16.
    "radix": "error",

    // Off because it requires the `u` or `v` flag on every regular expression, which is just noise
    // for patterns that only contain ASCII. no-misleading-character-class already reports the most
    // common mistake, an emoji inside `[...]`. What stays unreported is rare, such as `/^.$/`,
    // which does not match an emoji without the flag.
    "require-unicode-regexp": "off",

    // A generator with no `yield` in it either forgot one or should be an ordinary function.
    "require-yield": "error",

    // Off because it is only about style: the order of import statements.
    "sort-imports": "off",

    // Off because it is only about style, and the order of keys often carries meaning that
    // alphabetical order would destroy.
    "sort-keys": "off",

    // Off because it is only about style: the order of the variables in one declaration.
    "sort-vars": "off",

    // A `Symbol()` with no description shows up without a name in logs and debuggers.
    "symbol-description": "error",

    // You cannot see a byte order mark at the start of a file, but it breaks anything that reads
    // the first bytes. A shebang line, for example, stops working.
    "unicode-bom": "error",

    // Off because it also reports `node.children[0]` on the tree of a Markdown or HTML parser,
    // which has no `firstElementChild`.
    "unicorn/better-dom-traversing": "off",

    // The caught error has the same name everywhere, `err`. All handlers then read alike, and a
    // nested `catch` stands out. Names ending in `Error` are still allowed for when the kind of
    // error matters.
    "unicorn/catch-error-name": ["error", { "name": "err", "ignore": ["^\\w+Error$"] }],

    // Off because `this` in a static method is lost when you pass the method on, as in
    // `items.map(Parser.parse)`. The name of the class always works.
    "unicorn/class-reference-in-static-methods": "off",

    // Off because it only checks JSON, and a formatter sets the spaces there.
    "unicorn/comma-spacing": "off",

    // Off because it changes words in comments by a fixed list, such as `application` to `app`.
    // That is a matter of taste, not a mistake in the code.
    "unicorn/comment-content": "off",

    // Off because it is only about style: it asks for `return` as soon as the value of an arrow
    // function takes more than one line.
    "unicorn/consistent-arrow-return-style": "off",

    // Off because it is only about style: `assert(value)` versus `assert.ok(value)`.
    "unicorn/consistent-assert": "off",

    // Off because it asks for a prefix such as `is` on every boolean, also where `disabled` or
    // `checked` is the name that HTML and React use.
    "unicorn/consistent-boolean-name": "off",

    // Off because it is only about style: where the constructor, the fields and the methods sit in
    // a class.
    "unicorn/consistent-class-member-order": "off",

    // Off because it is only about spelling: `username` in place of `userName`. A variable then no
    // longer has the name of the property it comes from.
    "unicorn/consistent-compound-words": "off",

    // Off because it is only about style: `...(isNew ? { id } : {})` or `...(isNew && { id })`.
    "unicorn/consistent-conditional-object-spread": "off",

    // `new Date(date)` already copies a date. Going through `date.getTime()` adds a step that tells
    // the reader nothing.
    "unicorn/consistent-date-clone": "error",

    // Off because it reports `data.value` as soon as `value` was taken out of `data` somewhere. The
    // two can differ when `data` has changed since.
    "unicorn/consistent-destructuring": "off",

    // In `[...(flag ? [first, second] : "")]` the two branches have different types. When you
    // spread an array, the fallback should be `[]`.
    "unicorn/consistent-empty-array-spread": "error",

    // `index !== -1` asks directly whether the item was found. `index >= 0` and `index > -1` make
    // the reader work it out.
    "unicorn/consistent-existence-index-check": "error",

    // Off because it is only about style: a decorator before or after the word `export`.
    "unicorn/consistent-export-decorator-position": "off",

    // Off because it moves every inner function that captures nothing to the outer scope. A small
    // helper next to its only caller is often easier to read where it is.
    "unicorn/consistent-function-scoping": "off",

    // Off because it does nothing without options that say where to use which kind of function, and
    // that is only about style.
    "unicorn/consistent-function-style": "off",

    // Off because TypeScript already reports `JSON.parse(readFileSync(file))` without an encoding:
    // `JSON.parse` takes a string and not a `Buffer`.
    "unicorn/consistent-json-file-read": "off",

    // Off because TypeScript already reports `row?.id || row.name`, where the second part can
    // throw. `@typescript-eslint/no-unnecessary-condition` reports a `?.` that is not needed, and
    // finds it in more places.
    "unicorn/consistent-optional-chaining": "off",

    // This is only for consistency. A literal `${` in a template string is escaped in one way, as
    // `\${` and not as `$\{`.
    "unicorn/consistent-template-literal-escape": "error",

    // Off because it also reports `[...Key, options: Options]`, where the type `Key` already says
    // what comes first.
    "unicorn/consistent-tuple-labels": "off",

    // A subclass of `Error` has to set its own `name`. Otherwise it shows up as plain `Error` in
    // logs and stack traces. Its constructor also has to accept `options` and pass them to `super`,
    // so that the code that throws it can set `cause`.
    "unicorn/custom-error-definition": "error",

    // Off because it is only about style: `export default function App()`, or a function with
    // `export default App` below it.
    "unicorn/default-export-style": "off",

    // Use `element.dataset.id` in place of `setAttribute("data-id", ...)`. That way there is no
    // attribute name to misspell.
    "unicorn/dom-node-dataset": "error",

    // Empty braces have no space inside. oxfmt already formats them this way.
    "unicorn/empty-brace-spaces": "error",

    // An error created without a message tells you nothing about what went wrong when it shows up
    // in a log.
    "unicorn/error-message": "error",

    // This is only for consistency. Hex digits in escapes are uppercase, such as `\xA9`, so they
    // stand apart from the lowercase prefix.
    "unicorn/escape-case": "error",

    // Off because it is only about conditions in brackets, such as `TODO [>=2.0.0]`. Once the
    // version or the date is reached, code that nobody changed starts to fail.
    "unicorn/expiring-todo-comments": "off",

    // `if (items.length)` relies on truthiness. `items.length > 0` says what you are asking, and it
    // still reads correctly if the value ever stops being a number.
    "unicorn/explicit-length-check": "error",

    // `setTimeout(fn)` does not say what the delay is. Writing `0` shows that you mean to run on
    // the next tick and did not forget an argument.
    "unicorn/explicit-timer-delay": "error",

    // Off because file naming depends on the framework and on what a file exports, so one fixed
    // case does not suit every project.
    "unicorn/filename-case": "off",

    // Off because it does nothing without a naming pattern, and no pattern fits every project.
    "unicorn/id-match": "off",

    // Off because it does nothing useful without a list that says which import style to use for
    // each module, and there is no such list to set here.
    "unicorn/import-style": "off",

    // Off because it only checks JSON and CSS, and a formatter sets the indentation there.
    "unicorn/indent": "off",

    // Off because ESLint does not know which globals the browser has, so it reports every one in a
    // function passed to `page.evaluate`, such as `document`.
    "unicorn/isolated-functions": "off",

    // Off because it is only about style: `for (const item of items ?? [])`, or an `if` around the
    // loop.
    "unicorn/iteration-fallback-style": "off",

    // Off because it only checks files such as JSON and YAML, where the tool that reads the file
    // decides the names of the keys.
    "unicorn/key-name-casing": "off",

    // Off because `logical-assignment-operators` of ESLint itself reports and fixes exactly the
    // same.
    "unicorn/logical-assignment-operators": "off",

    // Off because any limit on how deeply calls are nested is arbitrary.
    // `Math.max(Math.min(Math.round(value), 9), 0)` is ordinary code.
    "unicorn/max-nested-calls": "off",

    // Off because it has a long list of short names to write in full, such as `props`, `ref` and
    // `args`, and most of them are names that every reader knows.
    "unicorn/name-replacements": "off",

    // `Date()` without `new` returns a string, and `new Number(1)` creates a wrapper object. Call
    // constructors with `new`, and call `String`, `Number`, `Boolean`, `Symbol` and `BigInt`
    // without it.
    "unicorn/new-for-builtins": "error",

    // A disable comment that names no rule turns off every check on that line, including checks
    // that are added later.
    "unicorn/no-abusive-eslint-disable": "error",

    // If a getter or setter reads or writes its own property through `this`, it calls itself again
    // and again until the stack overflows.
    "unicorn/no-accessor-recursion": "error",

    // Off because TypeScript already reports `user & user.active` and `options | {}`: the operands
    // of a bitwise operator must be numbers.
    "unicorn/no-accidental-bitwise-operator": "off",

    // Off because it is only about style: two short comments in a row, or one longer comment.
    "unicorn/no-adjacent-block-comments": "off",

    // An anonymous function or class used as the default export has no name in stack traces, and
    // you cannot find it by searching for it.
    "unicorn/no-anonymous-default-export": "error",

    // Off because it bans passing a function by name, as in `items.map(format)`. The trap it is
    // aimed at, `map(parseInt)`, is real but rare, and the rule reports every safe use as well.
    "unicorn/no-array-callback-reference": "off",

    // `all = all.concat(page)` in a loop copies everything collected so far on every pass, so twice
    // as many items take four times as long. Add them with `push`, or collect the lists and call
    // `flat()` once.
    "unicorn/no-array-concat-in-loop": "error",

    // `new Array(3).fill([])` puts the same array in every slot, so when you change one, all three
    // change.
    "unicorn/no-array-fill-with-reference-type": "error",

    // Off because `unicorn/no-array-fill-with-reference-type` already reports the harmful case, an
    // object or an array that every slot shares. `Array.from({ length: 3 }).fill(false)` is fine.
    "unicorn/no-array-from-fill": "off",

    // Off because it bans `shift` and `unshift` everywhere. They are only slow on a long array, and
    // most arrays they are used on are short.
    "unicorn/no-array-front-mutation": "off",

    // The `thisArg` parameter of `map`, `filter` and similar methods is left over from the time
    // before arrow functions. It is also easy to mistake for a real argument.
    "unicorn/no-array-method-this-argument": "error",

    // Off because `reduce` is the clearest tool for sums and for building one value from many. A
    // complete ban removes those uses too.
    "unicorn/no-array-reduce": "off",

    // `reverse()` reverses the array in place and returns that same array, so the caller's data
    // changes without the caller knowing. `toReversed()` returns a copy.
    "unicorn/no-array-reverse": "error",

    // `sort()` sorts the array in place and returns that same array, so the caller's data changes
    // without the caller knowing. `toSorted()` returns a copy.
    "unicorn/no-array-sort": "error",

    // `prices.sort((a, b) => a - b)[0]` sorts the whole array to read one value, and leaves the
    // array of the caller in another order. `Math.min(...prices)` does neither.
    "unicorn/no-array-sort-for-min-max": "error",

    // Off because it only reports an array that the function made itself, and changing that one
    // surprises nobody. `toSpliced` copies the whole array each time.
    "unicorn/no-array-splice": "off",

    // Off because the `*` at the start of each line is how nearly every editor and project writes
    // these comments.
    "unicorn/no-asterisk-prefix-in-documentation-comments": "off",

    // `filter`, `some`, `every` and `find` of an iterator do not wait for an async callback. They
    // see a promise, which is always true, so the filter keeps everything.
    "unicorn/no-async-iterator-callback": "error",

    // Off because `finally` waits for the promise that an async callback returns, so a callback
    // that closes a connection with `await` works as meant.
    "unicorn/no-async-promise-finally": "off",

    // `(await load()).items` hides an `await` inside a property access. If you store the awaited
    // value in a named variable, the code is easier to read and to debug.
    "unicorn/no-await-expression-member": "error",

    // `Promise.all([await first(), await second()])` runs the calls one after another. That is the
    // opposite of what `Promise.all` is for.
    "unicorn/no-await-in-promise-methods": "error",

    // Off because it reports files that only re-export other modules, and the public entry point of
    // a package is exactly that kind of file.
    "unicorn/no-barrel-files": "off",

    // A `File` is a `Blob` with a name. `URL.createObjectURL` ignores the name, and `FormData`
    // takes it as its third argument, so the extra object is not needed.
    "unicorn/no-blob-to-file": "error",

    // Off because TypeScript already reports it: a compare function must return a number, and `a >
    // b` is a boolean.
    "unicorn/no-boolean-sort-comparator": "off",

    // Off because it also reports the `break` of an ordinary `switch` inside a loop, which every
    // `case` needs.
    "unicorn/no-break-in-nested-loop": "off",

    // `drawImage` takes a canvas as it is. Copying its pixels with `getImageData` and
    // `putImageData`, or loading it as an image from a data URL, is extra work for the same
    // picture.
    "unicorn/no-canvas-to-image": "error",

    // Off because adding to the message and throwing the same error keeps its class and fields such
    // as `code`, which a new error with a `cause` does not have.
    "unicorn/no-caught-error-message-rewrite": "off",

    // Off because TypeScript already reports `a < b < c`: it compares a boolean with a number. The
    // rest are mostly comparisons that are meant, such as `(error !== undefined) !==
    // isErrorHandler`.
    "unicorn/no-chained-comparison": "off",

    // Off because TypeScript already reports `map['key']`: a `Map` or a `Set` has no such property.
    "unicorn/no-collection-bracket-access": "off",

    // Off because it reports every `key in record` and `if (record[key])`, which are the usual ways
    // to look something up in an object. It is right that `in` also finds inherited names such as
    // `constructor`, but that only matters for keys that come from outside.
    "unicorn/no-computed-property-existence-check": "off",

    // An input with a `min` above its `max` accepts no value at all, so the form can never be sent.
    "unicorn/no-conflicting-constraints": "error",

    // `items.splice(index, 1, item)` is `items[index] = item` written in a way that you have to
    // work out. `items.splice(-1, 0, item)` puts the item before the last one, not at the end.
    "unicorn/no-confusing-array-splice": "error",

    // `items.with(-1, value)` counts from the end, which is easy to miss. `with` also throws a
    // RangeError when the index is out of range.
    "unicorn/no-confusing-array-with": "error",

    // `console.log("total: ", total)` prints two spaces, because the console already puts one space
    // between its arguments.
    "unicorn/no-console-spaces": "error",

    // `x * 0` and `0 / x` are always zero, and that is almost never what you meant.
    "unicorn/no-constant-zero-expression": "error",

    // Off because it is only about style. Reading a value before a check, next to the others that
    // belong with it, is often the clearer order.
    "unicorn/no-declarations-before-early-exit": "off",

    // Off because it bans every assignment to `document.cookie`. The Cookie Store API that it
    // recommends is asynchronous and only works over HTTPS, so how a project writes cookies is its
    // own decision.
    "unicorn/no-document-cookie": "off",

    // For numbers and strings, `a === b || a < b` is the same as `a <= b`. The long form is easy to
    // get slightly wrong when someone edits it.
    "unicorn/no-double-comparison": "error",

    // Off because two conditions that do the same thing are often two separate reasons, each easier
    // to read on its own line than joined into one long condition.
    "unicorn/no-duplicate-if-branches": "off",

    // `a || a` checks the same value twice. It is usually a copy that was never changed, so the
    // value that should be there is never checked.
    "unicorn/no-duplicate-logical-operands": "error",

    // Off because `for (const user of users.filter(isActive))` says at the top which items the loop
    // is for. An `if` inside says it later and adds a level, only to save one short array.
    "unicorn/no-duplicate-loops": "off",

    // A `Set` keeps each value once, so writing one twice does nothing. It is usually a copy that
    // was never changed, and the value that was meant is missing.
    "unicorn/no-duplicate-set-values": "error",

    // An empty file does nothing. It is usually left behind after a move or a refactor.
    "unicorn/no-empty-file": "error",

    // Off because it only checks Markdown, and these presets are for JavaScript and TypeScript.
    "unicorn/no-empty-link-text": "off",

    // Off because it bans `error.name = 'AbortError'`, the short way to name an error without a
    // class of its own.
    "unicorn/no-error-property-assignment": "off",

    // Off because a script may export its functions for a test, and run only when
    // `import.meta.main` is true.
    "unicorn/no-exports-in-scripts": "off",

    // `for...of` supports `break`, `continue`, `return` and `await`, and it keeps the type
    // narrowing from the enclosing scope. `forEach` supports none of these.
    "unicorn/no-for-each": "error",

    // Off because `@typescript-eslint/prefer-for-of` already reports the loops that use the index
    // only to read the element. Most of the others need the index, often to walk two arrays at
    // once.
    "unicorn/no-for-loop": "off",

    // Off because the code that assigns to `globalThis` is mostly a polyfill or the setup of a
    // test, and there it is the point. TypeScript already asks you to declare a global before you
    // add one.
    "unicorn/no-global-object-property-assignment": "off",

    // If you change an array or object on the line right after you create it, you should have
    // created it with that content in the first place.
    "unicorn/no-immediate-mutation": "error",

    // A length is never below zero, so `items.length >= 0` is always true. The check that was meant
    // is usually `> 0`.
    "unicorn/no-impossible-length-comparison": "error",

    // A subclass that defines only the getter of a property hides the setter it inherited, and
    // assigning to the property then throws. Hiding the getter makes reading it give `undefined`.
    // TypeScript reports neither.
    "unicorn/no-incomplete-accessor-override": "error",

    // `querySelectorAll` always returns a list, so `if (!buttons)` is never true: check its
    // `length`. `querySelectorAll('button')[0]` collects every match to use one, which is what
    // `querySelector` finds.
    "unicorn/no-incorrect-query-selector": "error",

    // Off because it reports every `{name}` in a template string. That is how code, JSX and the
    // placeholders of another tool look inside one.
    "unicorn/no-incorrect-template-string-interpolation": "off",

    // Browsers ignore `frame-ancestors`, `sandbox` and `report-uri` in a `<meta>` tag. The page
    // looks protected and is not. Send them in a header.
    "unicorn/no-ineffective-csp-directives": "error",

    // `instanceof` on a built-in, such as `value instanceof Array`, gives `false` for a value from
    // another realm, such as an iframe, and also for primitives: `"text" instanceof String` is
    // `false`. `Array.isArray`, `typeof` and the `is*` helpers can be trusted.
    "unicorn/no-instanceof-builtins": "error",

    // Off because TypeScript already checks the number of arguments of every call.
    "unicorn/no-invalid-argument-count": "off",

    // `setAttribute('disabled', 'false')` disables the button: a boolean attribute is on whenever
    // it is there, whatever its value.
    "unicorn/no-invalid-boolean-attribute-value": "error",

    // `text.charAt(0)` is at most one character long, so comparing it with a longer string such as
    // `"ab"` is always `false`.
    "unicorn/no-invalid-character-comparison": "error",

    // `classList.add('primary active')` throws: each class is an argument of its own.
    "unicorn/no-invalid-dom-token": "error",

    // A `fetch` call that sends a body with a GET or HEAD request throws a `TypeError` when it
    // runs.
    "unicorn/no-invalid-fetch-options": "error",

    // Off because it also reports every `accept` that comes from a variable or a prop, which it
    // cannot check.
    "unicorn/no-invalid-file-input-accept": "off",

    // A hash of the wrong length makes the browser block the script, and one with an unknown
    // algorithm is not checked at all.
    "unicorn/no-invalid-integrity": "error",

    // Some options of `Intl` only fail when the code runs: `style: 'currency'` without a `currency`
    // throws, and so does `dateStyle` together with `year`.
    "unicorn/no-invalid-intl-options": "error",

    // A property has either a `get` or `set`, or a `value` or `writable`. `Object.defineProperty`
    // throws when it is given both kinds, and the types allow it.
    "unicorn/no-invalid-property-descriptor": "error",

    // If you pass `removeEventListener` an inline function or a new `bind()` result, it never
    // matches the listener you added, so nothing is removed.
    "unicorn/no-invalid-remove-event-listener": "error",

    // `new Response(body, { status: 204 })` throws, because a 204, 205 or 304 has no body. So does
    // a status outside 200 to 599.
    "unicorn/no-invalid-response-options": "error",

    // `setProperty` takes the CSS name, so `setProperty('backgroundColor', 'red')` does nothing and
    // reports nothing. The same goes for a value with `!important` in it, which belongs in the
    // third argument.
    "unicorn/no-invalid-style-set-property": "error",

    // Some units do not fit some `Temporal` types, and the call throws: an `Instant` has no
    // calendar, so you cannot add a day to it.
    "unicorn/no-invalid-temporal-arithmetic": "error",

    // The `protocol` of a `URL` ends with a colon, so `url.protocol === 'https'` is always false.
    "unicorn/no-invalid-url-protocol-comparison": "error",

    // `using` and `for...of` do not wait for a promise. An `async` method named `Symbol.dispose` is
    // not finished when the block ends, and one named `Symbol.iterator` cannot be looped over. The
    // async versions are `Symbol.asyncDispose` and `Symbol.asyncIterator`.
    "unicorn/no-invalid-well-known-symbol-methods": "error",

    // Off because it only checks Markdown. `eslint/no-script-url` checks the strings in code.
    "unicorn/no-javascript-url": "off",

    // Off because it reports `className` and `newItems`, which are ordinary names.
    "unicorn/no-keyword-prefix": "off",

    // `event.currentTarget` is `null` once the event has been handled, so reading it after an
    // `await` or in the function you give to `setState` fails. Read it into a variable first.
    "unicorn/no-late-current-target-access": "error",

    // `event.preventDefault()` after an `await` is too late: the browser has already followed the
    // link or sent the form.
    "unicorn/no-late-event-control": "error",

    // Off because it is only about layout, and a formatter removes the empty lines at the top of a
    // file.
    "unicorn/no-leading-empty-lines": "off",

    // An `if` that is the only statement inside another `if` can be one condition joined with `&&`.
    // That removes the extra level of nesting.
    "unicorn/no-lonely-if": "error",

    // Off because adding to a list while a `for...of` goes through it is well defined and a common
    // way to work through a queue.
    "unicorn/no-loop-iterable-mutation": "off",

    // Off because it only checks CSS, JSON and TOML. `eslint/no-loss-of-precision` checks the
    // numbers in code.
    "unicorn/no-loss-of-precision": "off",

    // A bare number as the depth of `flat()` does not tell the reader why that depth was chosen.
    // `Infinity` or a named constant does.
    "unicorn/no-magic-array-flat-depth": "error",

    // Off because it asks for a constant for every escape, also in a test that shows the exact
    // text, such as `'\u001B[33mhello'`.
    "unicorn/no-magic-escape-sequences": "off",

    // Off because it asks for each comment to be one long line, and most projects wrap theirs at
    // the width of the code.
    "unicorn/no-manually-wrapped-comments": "off",

    // `map.has(a) ? map.get(b) : fallback` checks one key and reads another. It is usually a copy
    // where one of the two names was not changed.
    "unicorn/no-mismatched-map-key": "error",

    // `sum += sum + extra` adds `sum` twice. This is what you get when `sum = sum + extra` is only
    // half rewritten to use `+=`.
    "unicorn/no-misrefactored-assignment": "error",

    // Off because a file that the build writes is not there yet when the code is linted, such as
    // `new URL('dist', import.meta.url)`.
    "unicorn/no-missing-local-resource": "off",

    // A promise settles only once. A second `resolve` or `reject` is ignored without any warning,
    // so you never find out that the code reached a path it should not have.
    "unicorn/no-multiple-promise-resolver-calls": "error",

    // Off because `import-x/no-named-default` reports the same, and also finds it in an `import
    // type`.
    "unicorn/no-named-default": "off",

    // Off because `!users.some(isAdmin)` reads as "no user is an admin". Turning it into
    // `users.every((user) => !isAdmin(user))` only moves the `!` and is not easier to read.
    "unicorn/no-negated-array-predicate": "off",

    // `!(a === b)` is `a !== b`. With the `!` far from the comparison, it is easy to read the
    // condition the wrong way round.
    "unicorn/no-negated-comparison": "error",

    // `if (!ready) { a } else { b }` forces the reader to flip the condition in their head to
    // follow the `else` branch. Swap the two branches and the negation goes away.
    "unicorn/no-negated-condition": "error",

    // `!a === b` negates `a`, not the comparison. What you meant is almost always `a !== b`.
    "unicorn/no-negation-in-equality-check": "error",

    // Off because it works against the formatter. The fix is to wrap the nested ternary in
    // parentheses, and oxfmt removes exactly those parentheses, so formatting the file brings the
    // report back.
    "unicorn/no-nested-ternary": "off",

    // `new Array(3)` gives three empty slots, but `new Array(3, 4)` gives `[3, 4]`. Nothing at the
    // call shows which one you meant.
    "unicorn/no-new-array": "error",

    // `new Buffer()` is deprecated because, depending on the argument, it could return
    // uninitialized memory. `Buffer.from` and `Buffer.alloc` say clearly what you want.
    "unicorn/no-new-buffer": "error",

    // Off because it also reports a value that is named after an action, such as `createUserDto`,
    // the usual name for the data of a request that creates a user.
    "unicorn/no-non-function-verb-prefix": "off",

    // Off because TypeScript already reports a property that a built-in object does not have, and
    // it knows the ones that a library adds, such as `Reflect.getMetadata`.
    "unicorn/no-nonstandard-builtin-properties": "off",

    // Off because it bans `null`, and JSON, the DOM and most libraries return it or expect it. You
    // cannot avoid it at those boundaries.
    "unicorn/no-null": "off",

    // With `(options = { size: 1, color: 2 })`, passing `{ size: 3 }` replaces the whole default,
    // so `color` is lost. Destructure the parameter and give each property its own default to keep
    // the rest.
    "unicorn/no-object-as-default-parameter": "error",

    // `Object.keys(map)` is always empty: the entries of a `Map` or a `Set` are not properties.
    // TypeScript accepts it, because every object may be passed there.
    "unicorn/no-object-methods-with-collections": "error",

    // Off because ESLint does not know which globals your code runs with, so it also reports
    // `process.env.PORT?.trim()` and `document.activeElement?.id`.
    "unicorn/no-optional-chaining-on-undeclared-variable": "off",

    // `preventDefault()` does nothing in a listener added with `passive: true`, which promises the
    // browser that it will not be called.
    "unicorn/no-prevent-default-in-passive-listener": "error",

    // Off because it bans `process.exit()` in every file without a `#!` line. Setting
    // `process.exitCode` is usually better, because `process.exit()` can cut off output that is
    // still being written. But a script sometimes has to stop while a timer or a connection would
    // keep it running, and the rule cannot tell when.
    "unicorn/no-process-exit": "off",

    // When `first === second`, checking `first > 0 && second > 0` checks the same value twice.
    // Either one check is not needed, or it was meant for another value.
    "unicorn/no-redundant-comparison": "error",

    // Off because a function that returns a `number` is more useful than one that returns the text
    // its callers happen to show.
    "unicorn/no-repeated-call-wrappers": "off",

    // Off because it bans `(item) => list.push(item)` as a callback, where nobody reads the length
    // that `push` returns.
    "unicorn/no-return-array-push": "off",

    // `classList.add('.active')` adds a class whose name starts with a dot, and
    // `getElementById('#app')` finds nothing. Only `querySelector` takes a selector.
    "unicorn/no-selector-as-dom-name": "error",

    // In a `style` prop, `border` after `borderColor` resets the color, so the color you wrote
    // never shows.
    "unicorn/no-shorthand-property-overrides": "error",

    // `Promise.all([one])` wraps a single promise for no reason. It is usually left over from a
    // time when there were several.
    "unicorn/no-single-promise-in-promise-methods": "error",

    // Off because typescript/no-extraneous-class reports the same class with only static members,
    // and an empty class as well.
    "unicorn/no-static-only-class": "off",

    // Off because it also reports `index - 1 < 0`, where the step back is what the code is about,
    // and a formula whose result is compared with zero.
    "unicorn/no-subtraction-comparison": "off",

    // `await` and dynamic `import()` treat any object or module with a `then` property as a
    // promise, and then they call it.
    "unicorn/no-thenable": "error",

    // Off because typescript/no-this-alias reports the same `const self = this`.
    "unicorn/no-this-assignment": "off",

    // Off because a method of an object may use `this` too, and many libraries expect it.
    // `noImplicitThis` already reports a `this` whose type is unknown.
    "unicorn/no-this-outside-of-class": "off",

    // Off because a module may keep state, such as a cache or a connection that is opened once, and
    // a `let` is the plain way to write that.
    "unicorn/no-top-level-assignment-in-function": "off",

    // Off because what it reports by default is a module that changes a global when it is imported,
    // and that is mostly a polyfill, where it is the point.
    "unicorn/no-top-level-side-effects": "off",

    // Off because `transition: all` works. Which properties to list is a choice about CSS, and most
    // CSS is not in the files checked here.
    "unicorn/no-transition-all": "off",

    // Off because a loop over two values does not repeat the code for each. That is usually why it
    // was written, as in a test that runs once for each value.
    "unicorn/no-two-element-array-literal-loop": "off",

    // You only need `typeof value === "undefined"` for names that may not be declared. For
    // everything else, `value === undefined` is the same check, and a typo in it cannot go
    // unnoticed.
    "unicorn/no-typeof-undefined": "error",

    // Off because a method that was not called has another type than its result, so TypeScript
    // reports the place that uses it. `@typescript-eslint/unbound-method` reports most of the rest.
    "unicorn/no-uncalled-method": "off",

    // Off because TypeScript already reports `this.name` when the class does not declare it.
    "unicorn/no-undeclared-class-members": "off",

    // `flat(1)` is the same as `flat()`, because one level is the default.
    "unicorn/no-unnecessary-array-flat-depth": "error",

    // Off because it also reports `flatMap((user) => (user.email ? [user.email] : []))`, which is
    // the short way to filter and convert at once and keeps the type right.
    "unicorn/no-unnecessary-array-flat-map": "off",

    // `items.splice(1, items.length)` is the same as `items.splice(1)`, because removing up to the
    // end is the default.
    "unicorn/no-unnecessary-array-splice-count": "error",

    // `await` on a value that is not a promise does nothing. It also makes the reader think there
    // is an asynchronous step when there is none.
    "unicorn/no-unnecessary-await": "error",

    // Off because `@typescript-eslint/no-unnecessary-boolean-literal-compare` reports the same, and
    // a property such as `error.expose === false` as well.
    "unicorn/no-unnecessary-boolean-comparison": "off",

    // Off because an argument that equals the default says what the call depends on, and it stays
    // right when the default changes.
    "unicorn/no-unnecessary-default-arguments": "off",

    // Off because `method: 'GET'` or `credentials: 'same-origin'` written out is harmless, and
    // tells a reader who does not know the default.
    "unicorn/no-unnecessary-fetch-options": "off",

    // Off because `globalThis.name` shows that the value is a global and not a variable that
    // somebody forgot to declare.
    "unicorn/no-unnecessary-global-this": "off",

    // `isOpen ? (isNew ? 'a' : 'b') : 'b'` writes the same result twice, and one of the two is
    // easily changed without the other. `isOpen && isNew ? 'a' : 'b'` writes it once.
    "unicorn/no-unnecessary-nested-ternary": "error",

    // Off because it reports a function that is called with the same value everywhere in its file,
    // which is what a helper of a test looks like. The parameter says what the value is.
    "unicorn/no-unnecessary-parameters": "off",

    // A polyfill such as `object-assign` adds a dependency for something every version you support
    // already has. The rule reads those versions from `engines` or `browserslist`, and says nothing
    // without them.
    "unicorn/no-unnecessary-polyfills": "error",

    // `items.slice(1, items.length)` and `items.slice(1, Infinity)` both do the same as
    // `items.slice(1)`.
    "unicorn/no-unnecessary-slice-end": "error",

    // Off because `items.splice(0, 1)` and `items.shift()` remove the same item, so it is only a
    // choice of style.
    "unicorn/no-unnecessary-splice": "off",

    // Off because `line.trim().startsWith('#')` is right and familiar. Trimming the other end as
    // well costs nothing you can measure.
    "unicorn/no-unnecessary-string-trim": "off",

    // `const [, , , fourth] = list` makes the reader count commas. `list[3]` says directly which
    // element you want.
    "unicorn/no-unreadable-array-destructuring": "error",

    // Off because it reports `for (const [key, value] of Object.entries(options ?? {}))`, which is
    // clear as it is.
    "unicorn/no-unreadable-for-of-expression": "off",

    // An arrow function that is called immediately and has a concise body in parentheses, such as
    // `(() => (value))()`, is a wall of brackets around a single expression.
    "unicorn/no-unreadable-iife": "error",

    // Off because `new TextEncoder().encode(text)` is ordinary code. A variable for the object in
    // the middle says nothing more.
    "unicorn/no-unreadable-new-expression": "off",

    // Off because it reports `({ size: [width, height] })`, which names both values where they come
    // in.
    "unicorn/no-unreadable-object-destructuring": "off",

    // A `Buffer` is often a small part of a larger block of memory, and `.buffer` is the whole
    // block. Without `byteOffset` and `byteLength` you read the bytes of something else.
    "unicorn/no-unsafe-buffer-conversion": "error",

    // `innerHTML` and its relatives insert raw HTML. If any part of that HTML comes from a user,
    // you have a cross-site scripting hole. Use `textContent` for text and `replaceChildren` to
    // empty an element.
    "unicorn/no-unsafe-dom-html": "error",

    // `JSON.stringify` turns a `Map` or a `Set` into `{}` without telling you, and throws for a
    // `bigint`.
    "unicorn/no-unsafe-json-serialization": "error",

    // Off because TypeScript already reports `result.value` before you check that `result.status`
    // is `'fulfilled'`.
    "unicorn/no-unsafe-promise-all-settled-values": "off",

    // Off because TypeScript already reports an object or an array that is used as a key.
    "unicorn/no-unsafe-property-key": "off",

    // A value put into the text of a query can change the query, which is how SQL injection works.
    // Use `?` and pass the value when you run it.
    "unicorn/no-unsafe-sqlite-interpolation": "error",

    // In the text that `replace` puts in, `$&`, `$1` and `$$` have a meaning of their own. A value
    // that contains one, such as a price or a piece of code, comes out changed. A function, `() =>
    // value`, is used as it is.
    "unicorn/no-unsafe-string-replacement": "error",

    // `items.map(save)` without using the result builds an array for nothing. When the callback is
    // async, nobody waits for it or catches its errors. Use a loop, or `await Promise.all(...)`.
    "unicorn/no-unused-builtin-method-return": "error",

    // `map` and `filter` of an iterator do nothing until something reads the result. When nothing
    // does, the callback never runs.
    "unicorn/no-unused-iterator-helper": "error",

    // Off because it only looks at one file, so it reports a property that is part of the type of a
    // request, of a library or of test data.
    "unicorn/no-unused-properties": "off",

    // `new URLSearchParams(url.href)` takes everything before the first `=` as the name of the
    // first parameter, so looking that one up finds nothing. Use `url.searchParams`.
    "unicorn/no-url-in-search-params": "error",

    // Off because `users.filter((user) => Boolean(user.email))` shows that the callback answers yes
    // or no, and the cast costs nothing.
    "unicorn/no-useless-boolean-cast": "off",

    // Off because `@typescript-eslint/no-unnecessary-type-conversion` reports nearly the same. What
    // only this rule reports is mostly `html.toString()` on a `String` object that is typed as a
    // kind of `string`, where the call is needed.
    "unicorn/no-useless-coercion": "off",

    // The argument in `new Set([])` and in `new Map(undefined)` makes no difference to the result.
    "unicorn/no-useless-collection-argument": "error",

    // `total += 0` and `price *= 1` change nothing. It is usually what is left of an edit, or the
    // number is wrong.
    "unicorn/no-useless-compound-assignment": "error",

    // Joining two literals, as in `"a" + "b"`, is something left over from an edit. Write it as one
    // string.
    "unicorn/no-useless-concat": "error",

    // A `continue` at the end of a loop does nothing, because the next round starts there anyway.
    // It makes the reader look for code that it skips.
    "unicorn/no-useless-continue": "error",

    // `delete` of a `Map` or a `Set` does nothing when the key is missing, and says whether it was
    // there. Asking `has` first looks the key up twice.
    "unicorn/no-useless-delete-check": "error",

    // Off because it reports every `else if` after a branch that exits, and that chain shows that
    // only one of the branches runs. `no-else-return` leaves the chain alone.
    "unicorn/no-useless-else": "off",

    // Calling `Error.captureStackTrace(this, MyError)` in the constructor of an `Error` subclass
    // repeats what `super()` has already done.
    "unicorn/no-useless-error-capture-stack-trace": "error",

    // `{ ...(options || {}) }` guards against something that cannot happen. Spreading `null` or
    // `undefined` into an object already does nothing.
    "unicorn/no-useless-fallback-in-spread": "error",

    // `new Set(iterator.toArray())` builds a whole array just to loop over it once. You can pass
    // the iterator directly.
    "unicorn/no-useless-iterator-to-array": "error",

    // `items.length === 0 || items.every(test)` repeats what `every` already does, because `every`
    // returns `true` for an empty array. In the same way, `some` returns `false` for one.
    "unicorn/no-useless-length-check": "error",

    // Off because `@typescript-eslint/no-unnecessary-condition` reports the same `isOpen || false`
    // and `isOpen && true`, and every other condition that the types already decide.
    "unicorn/no-useless-logical-operand": "off",

    // Off because in TypeScript it only reports a method that has a single `...args` and no return
    // type. An override that names its parameters is not reported.
    "unicorn/no-useless-override": "off",

    // In an `async` function, `return Promise.resolve(value)` is the same as `return value`, and
    // `return Promise.reject(err)` is the same as `throw err`.
    "unicorn/no-useless-promise-resolve-reject": "error",

    // Off because `import-x/export` reports the same name exported twice, also when it comes from
    // two different modules.
    "unicorn/no-useless-re-export": "off",

    // Off because a function that calls itself is often the clearest way to walk a tree or to try
    // again with other input.
    "unicorn/no-useless-recursion": "off",

    // `selected.union(new Set(others))` copies a `Set` only to read it. The methods of a `Set` do
    // not change what they are given.
    "unicorn/no-useless-set-construction": "error",

    // `[...[first, second]]` and `new Set([...items])` copy the values into an array that is thrown
    // away right after.
    "unicorn/no-useless-spread": "error",

    // Off because it reports a `case` that falls straight through to `default`. Listing those cases
    // shows that you thought about them and did not forget them.
    "unicorn/no-useless-switch-case": "off",

    // Off because `@typescript-eslint/no-unnecessary-template-expression` reports the useless ones.
    // This rule also reports `` `${count}` `` on a number, which is as clear as the `String(count)`
    // it asks for.
    "unicorn/no-useless-template-literals": "off",

    // Off because it removes an explicit `undefined`. `noImplicitReturns` sometimes requires
    // `return undefined`, and under `exactOptionalPropertyTypes` an explicit `undefined` is not the
    // same value as a missing one.
    "unicorn/no-useless-undefined": "off",

    // Something declared with `using` is closed when the function ends, so the caller who gets it
    // back gets a closed one.
    "unicorn/no-using-resource-escape": "error",

    // `^` is not a power in JavaScript: `2 ^ 10` is 8. The operator for that is `**`.
    "unicorn/no-xor-as-exponentiation": "error",

    // Write `1` instead of `1.0`, and `1.5` instead of `1.50`. This is only for consistency, but
    // the extra zeros also suggest a precision that numbers do not have.
    "unicorn/no-zero-fractions": "error",

    // Off because it works against the formatter. The rule wants uppercase hex digits, such as
    // `0xFF`, and oxfmt rewrites them to lowercase, so formatting the file brings the report back.
    // The rule has no options, so you cannot tell it to prefer lowercase.
    "unicorn/number-literal-case": "off",

    // A number that uses separators must group its digits correctly. `1_0000` is ten thousand, but
    // at a glance it looks like one thousand. Numbers without separators are left alone.
    "unicorn/numeric-separators-style": [
      "error",
      { "onlyIfContainsSeparator": true, "number": { "minimumDigits": 4 } }
    ],

    // Off because it is only about style: `x += 1` or `x = x + 1`.
    "unicorn/operator-assignment": "off",

    // `AbortSignal.any([first, second])` aborts with either signal and keeps the reason. Listening
    // to each one by hand misses a signal that has already aborted.
    "unicorn/prefer-abort-signal-any": "error",

    // `AbortSignal.timeout(5000)` needs no controller and no timer, and its reason is a
    // `TimeoutError`, so you can tell a timeout from a cancel.
    "unicorn/prefer-abort-signal-timeout": "error",

    // Off because `element.onclick = handler` replaces the handler and `addEventListener` adds one,
    // and both are valid choices.
    "unicorn/prefer-add-event-listener": "off",

    // In `addEventListener('click', close, true)` nothing says what `true` is for. `{ capture: true
    // }` does.
    "unicorn/prefer-add-event-listener-options": "error",

    // When you collect errors and then throw one that only says that something failed, the errors
    // themselves are lost. `AggregateError` carries them along.
    "unicorn/prefer-aggregate-error": "error",

    // `items.filter(test)[0]` builds the whole filtered array just to read one element. `find`
    // stops at the first match.
    "unicorn/prefer-array-find": "error",

    // `flat()` replaces the older ways of flattening an array, `[].concat(...items)` and `reduce`
    // with `concat`. Those are harder to recognize.
    "unicorn/prefer-array-flat": "error",

    // `items.map(fn).flat()` goes through the data twice and builds an extra array in between.
    // `flatMap` does both in one pass.
    "unicorn/prefer-array-flat-map": "error",

    // Off because `Array.fromAsync` is not in the types that the presets load for Node 22, so
    // TypeScript would report the code it asks for.
    "unicorn/prefer-array-from-async": "off",

    // `Array.from(nodes).map(read)` builds an array only to build another one from it.
    // `Array.from(nodes, read)` builds only one and is no harder to read. A loop that only calls
    // `push` is reported too.
    "unicorn/prefer-array-from-map": "error",

    // Off because `unicorn/new-for-builtins` and `unicorn/no-new-array` already report the
    // `Array(3)` in `[...Array(3).keys()]`, and ask for `Array.from({ length: 3 })` as well.
    "unicorn/prefer-array-from-range": "off",

    // `findIndex((item) => item === value)` does the same as `indexOf(value)`, with a callback that
    // is not needed.
    "unicorn/prefer-array-index-of": "error",

    // `for (const [, user] of users.entries())` asks for the index and throws it away. Loop over
    // `users`, or over `users.keys()` when you only need the index.
    "unicorn/prefer-array-iterable-methods": "error",

    // `items.reverse().find(isOpen)` turns the array of the caller around to search from the end.
    // `items.findLast(isOpen)` searches from the end and changes nothing.
    "unicorn/prefer-array-last-methods": "error",

    // `args.splice(2)[0]` reads one item, but also removes it and everything after it from `args`.
    // `args[2]` only reads.
    "unicorn/prefer-array-slice": "error",

    // `filter(test).length > 0` and `find(test) !== undefined` build or fetch a value when all you
    // want to know is whether one exists. `some` answers that question directly and stops early.
    "unicorn/prefer-array-some": "error",

    // `items[items.length - 1]` repeats the array name and makes an off-by-one mistake easy.
    // `items.at(-1)` has neither problem.
    "unicorn/prefer-at": "error",

    // Off because it bans `then`, `catch` and `finally`. That includes `main().catch(...)`, and a
    // short `load().then((user) => user.name)` that is passed on.
    "unicorn/prefer-await": "off",

    // `BigInt(1)` is the same as `1n`. The literal is checked as soon as the file is parsed.
    "unicorn/prefer-bigint-literals": "error",

    // `blob.text()` and `blob.arrayBuffer()` return promises. `FileReader` needs event handlers and
    // error handling written by hand to get the same result.
    "unicorn/prefer-blob-reading-methods": "error",

    // Wrapping code in a function and calling it at once, to keep its variables private, was needed
    // with `var`. With `const` and `let` a plain block does the same.
    "unicorn/prefer-block-statement-over-iife": "error",

    // `if (index === 0) { return true; } return false;` takes three lines to say `return index ===
    // 0;`.
    "unicorn/prefer-boolean-return": "error",

    // A property that the constructor sets to a constant, such as `this.count = 0`, belongs in a
    // class field. Declared there, it is visible at the top of the class and an early `return`
    // cannot skip it.
    "unicorn/prefer-class-fields": "error",

    // An `if`/`else` that adds or removes the same class does the job of `classList.toggle(name,
    // condition)`. Write the single call.
    "unicorn/prefer-classlist-toggle": "error",

    // Off because it replaces `charCodeAt` with `codePointAt`. The two return different things, and
    // code that works on UTF-16 units needs `charCodeAt`.
    "unicorn/prefer-code-point": "off",

    // Off because two checks in a row that both return are often two separate reasons, each easier
    // to read on its own line than joined into one long condition.
    "unicorn/prefer-combined-guards": "off",

    // Off because it is only about style. An `if` around the last part of a loop says when that
    // part runs.
    "unicorn/prefer-continue": "off",

    // `Date.now()` gives you the timestamp without creating a Date object, and its name says what
    // it does. `new Date().getTime()` and `+new Date()` do neither.
    "unicorn/prefer-date-now": "error",

    // `size = size || 1` in the function body replaces every falsy argument, including a `0` that
    // you passed on purpose. A default parameter applies only when the argument is `undefined`. A
    // fallback inside an expression, such as `parse(value ?? "1")`, is left alone.
    "unicorn/prefer-default-parameters": ["error", { "checkFallbackExpressions": false }],

    // Off because `map.entries()` and `map` give the same pairs at the same cost, and the first
    // says that you get a key and a value.
    "unicorn/prefer-direct-iteration": "off",

    // Off because it asks for `using`, which Node 22 cannot run.
    "unicorn/prefer-dispose": "off",

    // Use `append()` in place of `appendChild()`. It accepts several nodes and strings at once, and
    // it has no return value that you could misuse.
    "unicorn/prefer-dom-node-append": "error",

    // Off because reading `innerHTML` is safe, and `getHTML()` gives the same text. The danger is
    // in writing it, which `unicorn/no-unsafe-dom-html` reports.
    "unicorn/prefer-dom-node-html-methods": "off",

    // Use `child.remove()` in place of `parent.removeChild(child)`. The older call needs the
    // parent, and it throws if you give it the wrong one.
    "unicorn/prefer-dom-node-remove": "error",

    // `list.replaceChildren()` empties an element. `list.innerHTML = ''` does it by way of the HTML
    // parser, and a loop around `removeChild` takes three lines.
    "unicorn/prefer-dom-node-replace-children": "error",

    // Off because it replaces `innerText` with `textContent`, and the two are not interchangeable.
    // `innerText` follows CSS and skips hidden text.
    "unicorn/prefer-dom-node-text-content": "off",

    // Off because an `if` around the whole body of a function is only a matter of style.
    // `max-depth` already reports the nesting that is hard to follow.
    "unicorn/prefer-early-return": "off",

    // Off because it asks for a chain of `else if` as soon as two checks look at the same value,
    // also when each stands on its own, as in a test.
    "unicorn/prefer-else-if": "off",

    // Off because `Error.isError` is not in the types that the presets load for Node 22, so
    // TypeScript would report the code it asks for.
    "unicorn/prefer-error-is-error": "off",

    // A no-break space in `'John Doe'` looks like an ordinary one, so a comparison with the text
    // that a person types fails for no visible reason. `\u{A0}` shows that it is there.
    "unicorn/prefer-escaped-irregular-whitespace": "error",

    // `EventTarget` exists in browsers and in Node. `EventEmitter` exists only in Node, so
    // everywhere else you have to bundle it.
    "unicorn/prefer-event-target": "error",

    // Off because it is only a style choice between `export { item } from "./item.js"` and
    // importing first and then exporting.
    "unicorn/prefer-export-from": "off",

    // `Math.max(a, Math.max(b, c))` is `Math.max(a, b, c)`. The inner call makes the reader check
    // whether it is a `min`.
    "unicorn/prefer-flat-math-min-max": "error",

    // Off because it only looks at calls of `getOrInsert`, which is not in the types that the
    // presets load for Node 22 and 24.
    "unicorn/prefer-get-or-insert-computed": "off",

    // Off because `unicorn/prefer-number-properties` asks for the opposite, `Number.NaN` in place
    // of `NaN`.
    "unicorn/prefer-global-number-constants": "off",

    // Off because it is only a style choice between `globalThis` and `window`, `self` or `global`.
    // The specific name also tells the reader which environment the code expects.
    "unicorn/prefer-global-this": "off",

    // `Map.groupBy(orders, (order) => order.status)` replaces a loop that has to start each group
    // itself. Forgetting that part, or starting a group again, loses items.
    "unicorn/prefer-group-by": "error",

    // `map.get(key) !== undefined` reads a value only to see whether the key is there.
    // `map.has(key)` asks that question.
    "unicorn/prefer-has-check": "error",

    // Code that is identical at the start or end of every branch of an `if` belongs outside it. If
    // you leave the copies in place, they drift apart as soon as someone edits only one of them.
    "unicorn/prefer-hoisting-branch-code": "error",

    // Off because an `http://` address is not always one to visit. It may be an identifier, such as
    // that of the SVG document type, or text that the code compares with. The fix would change what
    // the code does.
    "unicorn/prefer-https": "off",

    // `import { 'join' as joinPath }` needs no quotes. They are only for a name that is not an
    // identifier, such as `'content-type'`.
    "unicorn/prefer-identifier-import-export-specifiers": "error",

    // Off because Next.js leaves `import.meta.dirname` and `import.meta.filename` undefined in the
    // code it builds, while their type says `string`. The `fileURLToPath(import.meta.url)` that
    // this rule reports works there and in Node.
    "unicorn/prefer-import-meta-properties": "off",

    // Off because typescript/prefer-includes reports the same `indexOf(item) !== -1`, and it knows
    // the type. This rule also reports an object that has `indexOf` and no `includes`.
    "unicorn/prefer-includes": "off",

    // Off because TypeScript narrows the type after `status === 204 || status === 304` and reports
    // a value that cannot occur. After `[204, 304].includes(status)` it does neither.
    "unicorn/prefer-includes-over-repeated-comparisons": "off",

    // `new Set(tags)` does the same as an empty `Set` and a loop that adds every tag, in one line
    // with nothing to get wrong.
    "unicorn/prefer-iterable-in-constructor": "error",

    // Off because `Iterator.concat` is not in the types that the presets load for Node 22 and 24,
    // and many browsers do not have it yet.
    "unicorn/prefer-iterator-concat": "off",

    // `[...users.values()].find(isAdmin)` copies every value into an array before it looks at the
    // first one. `users.values().find(isAdmin)` makes no copy and stops at the first match.
    "unicorn/prefer-iterator-helpers": "error",

    // Off because `[...users.values()]` and `users.values().toArray()` make the same array, and
    // everybody knows the first.
    "unicorn/prefer-iterator-to-array": "off",

    // `users.values().toArray().map(format)` makes one array to read it and another for the result.
    // With `toArray` at the end there is only the result.
    "unicorn/prefer-iterator-to-array-at-end": "error",

    // Off because `Iterator.zip` is not in the types that these presets load: Node does not have it
    // yet.
    "unicorn/prefer-iterator-zip": "off",

    // Off because an import finds the file in another way, runs before everything else and keeps
    // the first result. Whether that is what you want depends on the file.
    "unicorn/prefer-json-import": "off",

    // `event.keyCode` and `event.which` are deprecated, and their values depend on the keyboard
    // layout. `event.key` gives you the character or the key name itself.
    "unicorn/prefer-keyboard-event-key": "error",

    // `'\u{41}dmin'` is `'Admin'`, but nobody can read it and a search does not find it. An escape
    // is for a character you cannot see or type.
    "unicorn/prefer-literal-ascii": "error",

    // Off because it is only about style: `location.href = url` and `location.assign(url)` do the
    // same.
    "unicorn/prefer-location-assign": "off",

    // `value ? value : fallback` writes `value` twice and evaluates it twice. `value || fallback`
    // or `value ?? fallback` writes it once and evaluates it once.
    "unicorn/prefer-logical-operator-over-ternary": "error",

    // Off because it only reports an object that is read with names written in the code, such as
    // `table.email`. A `Map` helps when the name comes from outside, and it leaves that case out.
    "unicorn/prefer-map-from-entries": "off",

    // After `map.has(key)`, TypeScript still says that `map.get(key)` can be `undefined`. Call
    // `get` once and check what it gives: that is one lookup, and the type is right.
    "unicorn/prefer-map-get": "error",

    // `offset < 0 ? -offset : offset` is `Math.abs(offset)`. With the function call you cannot get
    // the comparison the wrong way round.
    "unicorn/prefer-math-abs": "error",

    // A hand-typed `3.14159` is less precise than `Math.PI`, and it can hide a mistyped digit. The
    // same is true of the other `Math` constants.
    "unicorn/prefer-math-constants": "error",

    // `height > 50 ? 50 : height` is `Math.min(height, 50)`. With the function call you cannot get
    // the comparison the wrong way round.
    "unicorn/prefer-math-min-max": "error",

    // Off because it replaces `value | 0` with `Math.trunc(value)`. The two give different results
    // outside the 32-bit range, and people sometimes use the bitwise form for exactly that reason.
    "unicorn/prefer-math-trunc": "off",

    // Off because `isMac ? t('keys.option') : t('keys.alt')` shows two whole calls that you can
    // search for. Joining them into `t(isMac ? 'keys.option' : 'keys.alt')` is no clearer.
    "unicorn/prefer-minimal-ternary": "off",

    // Use `before()`, `after()` and `replaceWith()` in place of `insertBefore()`, `replaceChild()`
    // and `insertAdjacentElement()`. The older methods need the parent node, and their arguments
    // are easy to pass in the wrong order.
    "unicorn/prefer-modern-dom-apis": "error",

    // Use `Math.log10(value)` and `Math.hypot(first, second)` in place of formulas written by hand.
    // The hand-written ones are longer and lose precision.
    "unicorn/prefer-modern-math-apis": "error",

    // Off because import/no-commonjs and typescript/no-require-imports already report `require` and
    // `module.exports`. With all three on, the same line is reported twice.
    "unicorn/prefer-module": "off",

    // `&nbsp;` and `&copy;` say which character they stand for. `&#160;` and `&#169;` are the same
    // two as numbers.
    "unicorn/prefer-named-character-references": "error",

    // `items.map((item) => String(item))` is the same as `items.map(String)`. The wrapper function
    // adds nothing.
    "unicorn/prefer-native-coercion-functions": "error",

    // `items.slice(items.length - 2)` is the same as `items.slice(-2)`, and the short form does not
    // repeat the array name.
    "unicorn/prefer-negative-index": "error",

    // `import fs from "node:fs"` cannot be shadowed by an npm package named `fs`. It also shows at
    // a glance that you are importing a built-in module.
    "unicorn/prefer-node-protocol": "error",

    // Off because it replaces `parseInt` and `parseFloat` with `Number()`, and they are not
    // interchangeable. `parseFloat("12px")` is `12`, but `Number("12px")` is `NaN`.
    "unicorn/prefer-number-coercion": "off",

    // Off because `Number.isInteger(port)` is right when the code also checks a range, as it
    // usually does. The range already rules out an integer that is too large to be exact.
    "unicorn/prefer-number-is-safe-integer": "off",

    // `Number.isNaN` and `Number.isFinite` do not convert their argument first, but the global
    // versions do. For example, `isNaN("text")` is `true`. To stay consistent, the rule also
    // requires the `Number.` forms of `parseInt` and `parseFloat`.
    "unicorn/prefer-number-properties": "error",

    // Off because it is only about style: two calls of `Object.defineProperty`, or one of
    // `Object.defineProperties`.
    "unicorn/prefer-object-define-properties": "off",

    // Off because the two forms treat a property that is `undefined` differently, and the one it
    // asks for first copies the whole object.
    "unicorn/prefer-object-destructuring-defaults": "off",

    // Use `Object.fromEntries(pairs)` in place of a `reduce` that builds an object one key at a
    // time. The `reduce` version is longer and easy to get wrong.
    "unicorn/prefer-object-from-entries": "error",

    // In a loop over `Object.keys(prices)`, TypeScript says that `prices[name]` can be `undefined`.
    // `Object.entries(prices)` gives the name and the value together, without that check.
    "unicorn/prefer-object-iterable-methods": "error",

    // Off because an overlay that follows an element has to move while the page scrolls, and
    // `IntersectionObserver` does not say when that happens.
    "unicorn/prefer-observer-apis": "off",

    // When you do not use the error, write `catch {` without a parameter. That shows you are
    // ignoring the error on purpose.
    "unicorn/prefer-optional-catch-binding": "error",

    // Off because it reports a single optional parameter before the options.
    // `@typescript-eslint/max-params` already limits how many there are.
    "unicorn/prefer-options-parameter": "off",

    // Off because it reports every path drawn in a loop, and most of them are different each time,
    // so there is nothing to keep in a `Path2D`.
    "unicorn/prefer-path2d": "off",

    // Off because it also reports a method such as `_write`, which Node calls by that name on a
    // stream. TypeScript has `private` for the members that are your own.
    "unicorn/prefer-private-class-fields": "off",

    // `new Promise((resolve) => { resolve(5); })` is `Promise.resolve(5)`. The long form looks as
    // if something had to be waited for.
    "unicorn/prefer-promise-static-methods": "error",

    // Off because `Promise.try` is not in the types that the presets load for Node 22, so
    // TypeScript would report the code it asks for.
    "unicorn/prefer-promise-try": "off",

    // Taking `resolve` out of `new Promise` needs a `let` that TypeScript does not know is set.
    // `Promise.withResolvers()` gives you the promise and its `resolve` as constants.
    "unicorn/prefer-promise-with-resolvers": "error",

    // `[].slice.call(list)` creates an empty array just to borrow its method.
    // `Array.prototype.slice.call(list)` borrows the method directly.
    "unicorn/prefer-prototype-methods": "error",

    // Off because it is only a style choice between `querySelector` and `getElementById` or the
    // other older lookups. The older ones are still correct, and they are faster.
    "unicorn/prefer-query-selector": "off",

    // Off because `process.nextTick` runs before the microtasks that are already waiting, so
    // replacing it changes the order in which code runs.
    "unicorn/prefer-queue-microtask": "off",

    // Off because it is only a style choice between `Reflect.apply(fn, thisArg, args)` and
    // `fn.apply(thisArg, args)`.
    "unicorn/prefer-reflect-apply": "off",

    // Off because `RegExp.escape` is not in the types that the presets load for Node 22, so
    // TypeScript would report the code it asks for.
    "unicorn/prefer-regexp-escape": "off",

    // Off because it is only about style. It chooses between `text.match(pattern)` and
    // `pattern.exec(text)` for a non-global pattern.
    "unicorn/prefer-regexp-exec": "off",

    // `pattern.test(text)` returns a boolean. `text.match(pattern)` builds the whole array of
    // matches, and then you only check whether it is truthy.
    "unicorn/prefer-regexp-test": "error",

    // `Response.json(data)` serializes the body and sets the `Content-Type` header for you. `new
    // Response(JSON.stringify(data))` leaves the header out.
    "unicorn/prefer-response-static-json": "error",

    // Off because `list.querySelector('table button')` only differs from the form with `:scope`
    // when the `table` is outside `list`. That is rare, and most reports are in tests that search
    // the whole page.
    "unicorn/prefer-scoped-selector": "off",

    // Off because it turns an array that is only used with `includes` into a Set. The lists it
    // usually matches are short, and for those you cannot measure the difference.
    "unicorn/prefer-set-has": "off",

    // `first.union(second)` and `first.isSubsetOf(second)` say what you are doing with two sets.
    // Written with spreads and `has`, the reader has to work it out.
    "unicorn/prefer-set-methods": "error",

    // `[...set].length` copies the whole set into an array just to count it. `set.size` already
    // holds the count.
    "unicorn/prefer-set-size": "error",

    // Off because it is only about style: `{ getUrl() { return url; } }` or `{ getUrl: () => url
    // }`.
    "unicorn/prefer-short-arrow-method": "off",

    // Everyone knows `\n` and `\t`. `\u000A` and `\u0009` are the same characters, and you have to
    // look them up.
    "unicorn/prefer-short-escape-sequences": "error",

    // Off because the order of conditions often matters: the first may be there so that the second
    // is safe to read, or to say what the check is about.
    "unicorn/prefer-simple-condition-first": "off",

    // `(a, b) => (a > b ? 1 : -1)` never says that two values are equal, so what order they end up
    // in is up to the engine. Use `a - b` for numbers and `a.localeCompare(b)` for text that people
    // read. An array of other strings needs no function.
    "unicorn/prefer-simple-sort-comparator": "error",

    // Off because `!(isDragging && !isLocked)` and `!isDragging || isLocked` mean the same, and
    // which one is clearer depends on what the condition is about.
    "unicorn/prefer-simplified-conditions": "off",

    // Off because `users.some(isAdmin) || users.some(isOwner)` reads better than one callback that
    // joins both. The second search only runs when the first finds nothing.
    "unicorn/prefer-single-array-predicate": "off",

    // Off because it merges consecutive `push()` calls into one. Separate calls are often clearer,
    // with one call for each line of logic.
    "unicorn/prefer-single-call": "off",

    // Off because it is only about style: it also asks you to drop a variable such as `const body =
    // await request.json()`, whose name says what the value is.
    "unicorn/prefer-single-object-destructuring": "off",

    // Off because `text.replaceAll('.', '-').replaceAll('/', '-')` is easier to read than a regular
    // expression in which some characters have to be escaped.
    "unicorn/prefer-single-replace": "off",

    // A variable that is declared above an `if` and only used inside it looks as if the code below
    // needed it too. Types are left out, because at the top of the file they are easier to find.
    "unicorn/prefer-smaller-scope": ["error", { "checkTypeAliases": false }],

    // Off because the limit in `text.split(':', 1)[0]` repeats the index, and saves time only when
    // the text is very long.
    "unicorn/prefer-split-limit": "off",

    // Use `[...items]` in place of `Array.from(items)`, `items.slice()` and `[].concat(items)`.
    // That leaves one way to copy an array.
    "unicorn/prefer-spread": "error",

    // Off because it is only about style: `count.toString()` or `String(count)`. On a number the
    // two are the same.
    "unicorn/prefer-string-coercion": "off",

    // A loop around `pattern.exec(text)` never ends when the pattern loses its `g` flag.
    // `text.matchAll(pattern)` throws in that case, and needs no variable outside the loop.
    "unicorn/prefer-string-match-all": "error",

    // `'0'.repeat(5 - code.length) + code` throws when the code is longer than five characters.
    // `code.padStart(5, '0')` leaves it as it is.
    "unicorn/prefer-string-pad-start-end": "error",

    // Off because it is only a style choice between `String.raw` and doubled backslashes in a
    // string.
    "unicorn/prefer-string-raw": "off",

    // Off because it reports any string of three spaces or more. A short one, such as an indent, is
    // clearer written out.
    "unicorn/prefer-string-repeat": "off",

    // `replaceAll` says that every occurrence is replaced. `replace` with a `g` regex does the same
    // thing only until someone drops the flag.
    "unicorn/prefer-string-replace-all": "error",

    // `substr` is deprecated, and `substring` swaps its arguments when the start is greater than
    // the end. `slice` has neither problem, and it accepts negative indices.
    "unicorn/prefer-string-slice": "error",

    // Off because typescript/prefer-string-starts-ends-with does this better. It uses types to
    // recognize more ways of writing the same check.
    "unicorn/prefer-string-starts-ends-with": "off",

    // `trimLeft` and `trimRight` are only aliases of `trimStart` and `trimEnd`, and they are
    // deprecated.
    "unicorn/prefer-string-trim-start-end": "error",

    // `structuredClone(value)` copies dates, maps, sets and circular references correctly.
    // `JSON.parse(JSON.stringify(value))` turns dates into strings and drops `undefined`.
    "unicorn/prefer-structured-clone": "error",

    // Off because it is only about style. A short chain of `else if` is as clear, and TypeScript
    // narrows the type in both.
    "unicorn/prefer-switch": "off",

    // Off because `Temporal` is not in the types that these presets load, so TypeScript would
    // report the code it asks for.
    "unicorn/prefer-temporal": "off",

    // Off because `Temporal` is not in the types that these presets load, so TypeScript would
    // report the code it asks for.
    "unicorn/prefer-temporal-conversion": "off",

    // Off because it also reports an early return, `if (isEmpty) { return a; } return b;`, which is
    // easier to read than a ternary when the condition or a value is long.
    "unicorn/prefer-ternary": "off",

    // In `then(onFulfilled, onRejected)`, the second argument does not catch an error thrown by the
    // first. A `catch` after the `then` handles both.
    "unicorn/prefer-then-catch": "error",

    // Off because it also reports an attribute with a value, such as `aria-invalid="true"`.
    // `toggleAttribute` sets an empty value, which means something else there.
    "unicorn/prefer-toggle-attribute": "off",

    // Off because it requires top-level `await` in place of an async entry function. A module that
    // awaits at the top level blocks everything that imports it, and a library should not force
    // that on its users.
    "unicorn/prefer-top-level-await": "off",

    // Off because it requires `TypeError` for every throw that comes after a type check. Which
    // error class to throw is a design decision, and the rule cannot see it.
    "unicorn/prefer-type-error": "off",

    // Off because it is only about style: where `{ id: string }` sits in a union type.
    "unicorn/prefer-type-literal-last": "off",

    // Off because `Uint8Array.fromBase64` is not in the types that the presets load for Node 22, so
    // TypeScript would report the code it asks for.
    "unicorn/prefer-uint8array-base64": "off",

    // Off because `Uint8Array.fromHex` is not in the types that the presets load for Node 22, so
    // TypeScript would report the code it asks for.
    "unicorn/prefer-uint8array-hex": "off",

    // `offset * -1` is `-offset`. The multiplication looks like a scale factor that might be
    // something other than `-1`.
    "unicorn/prefer-unary-minus": "error",

    // Write `\u{A9}` instead of `\xA9` or `\u00A9`. This is only for consistency, so that every
    // escape uses the one form that covers all characters, emoji included.
    "unicorn/prefer-unicode-code-point-escapes": "error",

    // `URL.canParse(text)` says whether a URL is valid. Creating a `URL` in a `try` only to see
    // whether it throws is a longer way to ask the same.
    "unicorn/prefer-url-can-parse": "error",

    // Off because it is only about style: `url.toString()` and `url.href` are the same string.
    "unicorn/prefer-url-href": "off",

    // Splitting a query string at `&` and `=` leaves `%20` and `+` in the values, and cuts off a
    // value that has a `=` in it. `URLSearchParams` gets both right.
    "unicorn/prefer-url-search-parameters": "error",

    // `while (true) { if (isDone) { break; } ... }` hides when the loop ends. `while (!isDone)`
    // says it where the reader looks first.
    "unicorn/prefer-while-loop-condition": "error",

    // Write `new URL("file.js", base)` without the redundant `./` prefix. This rule is only for
    // consistency.
    "unicorn/relative-url-style": "error",

    // `join()` without an argument uses a comma, and that is rarely what you had in mind. Writing
    // `join(",")` shows that you want the comma.
    "unicorn/require-array-join-separator": "error",

    // Off because `@typescript-eslint/require-array-sort-compare` reports the same, and leaves out
    // an array of strings, where the default order is right.
    "unicorn/require-array-sort-compare": "off",

    // In `[data-name="${name}"]`, a quote or a backslash in the name makes `querySelector` throw or
    // find something else. `CSS.escape(name)` prevents that.
    "unicorn/require-css-escape": "error",

    // Off because it only checks Markdown, and does nothing without a list of fields.
    "unicorn/require-frontmatter-fields": "off",

    // `import data from "./data.json" with {}` has an empty attribute list that says nothing. It is
    // a leftover.
    "unicorn/require-module-attributes": "error",

    // Off because import/no-empty-named-blocks reports `import {} from "x"` and
    // typescript/no-useless-empty-export reports an `export {}` that does nothing. Only `export {}
    // from "x"` is left, which nobody writes by accident.
    "unicorn/require-module-specifiers": "off",

    // `toFixed()` without an argument rounds to zero decimal places. Writing `toFixed(0)` shows
    // that you mean it.
    "unicorn/require-number-to-fixed-digits-argument": "error",

    // The browser waits for a `wheel` or `touchmove` listener before it scrolls, in case it calls
    // `preventDefault()`. With `{ passive: true }` it does not have to wait.
    "unicorn/require-passive-events": "error",

    // Off because it reports `self.postMessage(message)` in a worker file that is checked with the
    // types of the DOM, and the origin it asks for throws there. Such a file needs `WebWorker` in
    // `lib` instead.
    "unicorn/require-post-message-target-origin": "off",

    // Off because TypeScript already reports a `set` or `deleteProperty` of a proxy that does not
    // return a boolean.
    "unicorn/require-proxy-trap-boolean-return": "off",

    // Off because it is only about layout, and Prettier and Oxfmt add these parentheses.
    "unicorn/require-spread-parentheses": "off",

    // A character such as `é` can be split over two chunks of a response. Without `{ stream: true
    // }`, each half is decoded on its own and becomes `�`.
    "unicorn/require-text-decoder-streaming": "error",

    // Off because it is only about style: a short block comment on one line, or on three.
    "unicorn/single-line-block-comment-style": "off",

    // Off because it does nothing without a list of texts to replace.
    "unicorn/string-content": "off",

    // Put braces around a `case` body only where a `let` or `const` needs the scope. Anywhere else
    // they add a level of nesting for nothing.
    "unicorn/switch-case-braces": ["error", "avoid"],

    // A `break` left outside the braces of its `case` block is a leftover from a refactor. It
    // belongs inside the braces, next to the code it ends.
    "unicorn/switch-case-break-position": "error",

    // Off because its fix changes the spaces inside a string, and with them the text. It also
    // reports the snapshots that Vitest and Jest write.
    "unicorn/template-indent": "off",

    // Off because it is only a style choice between `"utf8"` and `"utf-8"`. Both are accepted
    // wherever you name an encoding.
    "unicorn/text-encoding-identifier-case": "off",

    // Create errors with `new`. `throw Error(...)` works for built-in errors, but it fails for a
    // custom error defined as a class.
    "unicorn/throw-new-error": "error",

    // Off because `complexity` already limits the whole function, including what is inside a `try`.
    "unicorn/try-complexity": "off",

    // A comparison such as `x === NaN` is always false. tsc reports this too, but only in .ts
    // files.
    "use-isnan": "error",

    // A misspelled comparison such as `typeof x === "strnig"` can never be true. tsc reports this
    // too, but only in .ts files.
    "valid-typeof": "error",

    // Wherever you write a `var`, it is hoisted to the top of its function, so that is where you
    // must write it. This rule backs up no-var for any `var` that gets past it.
    "vars-on-top": "error",

    // Off because it does nothing without options, and `each` and `for` only differ in how they
    // pass an array.
    "vitest/consistent-each-for": "off",

    // Off because Vitest finds both `cart.test.ts` and `cart.spec.ts`. The project decides which
    // one to use.
    "vitest/consistent-test-filename": "off",

    // Off because `it` and `test` are the same function. Which one to use is only a matter of
    // style.
    "vitest/consistent-test-it": "off",

    // Off because `vi` and `vitest` are the same object. Which one to use is only a matter of
    // style.
    "vitest/consistent-vitest-vi": "off",

    // A test without an assertion passes as long as nothing throws, so it does not say whether the
    // result is right. A function of your own counts when its name starts with `expect` or
    // `assert`, and so does `.expect(200)` of supertest.
    "vitest/expect-expect": [
      "error",
      {
        "assertFunctionNames": [
          "expect",
          "expect*",
          "assert",
          "assert*",
          "**.expect",
          "**.expect*",
          "**.assert*"
        ]
      }
    ],

    // Vitest moves `vi.mock` to the top of the file, so inside a function or a test it still runs
    // before everything else, whatever stands around it.
    "vitest/hoisted-apis-on-top": "error",

    // Off because how many checks a test needs depends on what it tests, not on a fixed number.
    "vitest/max-expects": "off",

    // Off because how deep the groups go depends on what is tested, not on a fixed number.
    "vitest/max-nested-describe": "off",

    // `toBeCalled` and `toThrowError` are second names of `toHaveBeenCalled` and `toThrow`. Vitest
    // has deprecated them, and the fix writes the first name.
    "vitest/no-alias-methods": "error",

    // Off because it also reports a comment with `it (` or `test (` in a sentence.
    "vitest/no-commented-out-tests": "off",

    // An `expect` in an `if` or a `catch` may never run, and the test passes without having
    // checked anything.
    "vitest/no-conditional-expect": "error",

    // Off because it also reports a check that narrows a type, as in `if (user === undefined) {
    // throw new Error('No user'); }`. no-conditional-expect reports the condition that hides a
    // check.
    "vitest/no-conditional-in-test": "off",

    // Off because a test that only makes sense for one platform or one database is often written
    // in an `if`.
    "vitest/no-conditional-tests": "off",

    // A skipped test looks like a passing one in most reports, and nobody comes back to it. Fix
    // the test, or delete it when what it checks is gone.
    "vitest/no-disabled-tests": "error",

    // Off because the plugin has deprecated it: Vitest passes no `done` to a test.
    "vitest/no-done-callback": "off",

    // With two `beforeEach` in one `describe`, a reader finds the first and misses that the second
    // changes the setup again.
    "vitest/no-duplicate-hooks": "error",

    // With one `it.only` left behind, the other tests in the file no longer run, and the run still
    // passes.
    "vitest/no-focused-tests": "error",

    // Off because `beforeEach` and `afterEach` are the ordinary way to set up and clean up.
    "vitest/no-hooks": "off",

    // When two tests in one `describe` have the same title, a failure does not say which of them
    // it was. It is often a copy whose title was never changed.
    "vitest/no-identical-title": "error",

    // Vitest does not see a test that uses `it` or `test` from `node:test`. It is an easy mistake
    // with automatic imports.
    "vitest/no-import-node-test": "error",

    // Off because it asks for the globals of Vitest, which are only there when the config turns
    // them on.
    "vitest/no-importing-vitest-globals": "off",

    // An inline snapshot with `${}` in it cannot be updated: the test runner writes the text over
    // it.
    "vitest/no-interpolation-in-snapshots": "error",

    // Off because how long a snapshot may be depends on what it shows, not on a fixed number of
    // lines.
    "vitest/no-large-snapshots": "off",

    // A mock imported from `__mocks__` by its path is another copy than the one the code under
    // test gets, so what you set on it has no effect.
    "vitest/no-mocks-import": "error",

    // Off because it does nothing without a list of matchers.
    "vitest/no-restricted-matchers": "off",

    // Off because it does nothing without a list of methods.
    "vitest/no-restricted-vi-methods": "off",

    // Off because it reports an `expect` in a class method that a test calls, such as
    // `page.expectTitle()`, and no option allows that. `additionalTestBlockFunctions` only covers
    // functions that are listed by name, such as `afterEach`.
    "vitest/no-standalone-expect": "off",

    // Off because Vitest has no `xit` or `fit`, so TypeScript already reports them.
    "vitest/no-test-prefixes": "off",

    // Off because it also reports a promise that a test returns, as in `return
    // request(app).get('/')`. The test runner waits for it, so nothing is wrong there.
    "vitest/no-test-return-statement": "off",

    // `await expect(async () => { await save(); }).rejects` wraps a promise in a function for
    // nothing. Give `expect` the promise itself. The rule does not see `expect(async () => { ...
    // }).not.toThrow()`, which always passes, because an async function never throws.
    "vitest/no-unneeded-async-expect-function": "error",

    // Off because it only sets empty lines, which is what a formatter is for.
    "vitest/padding-around-after-all-blocks": "off",

    // Off because it only sets empty lines, which is what a formatter is for.
    "vitest/padding-around-after-each-blocks": "off",

    // Off because it only sets empty lines, which is what a formatter is for.
    "vitest/padding-around-all": "off",

    // Off because it only sets empty lines, which is what a formatter is for.
    "vitest/padding-around-before-all-blocks": "off",

    // Off because it only sets empty lines, which is what a formatter is for.
    "vitest/padding-around-before-each-blocks": "off",

    // Off because it only sets empty lines, which is what a formatter is for.
    "vitest/padding-around-describe-blocks": "off",

    // Off because it only sets empty lines, which is what a formatter is for.
    "vitest/padding-around-expect-groups": "off",

    // Off because it only sets empty lines, which is what a formatter is for.
    "vitest/padding-around-test-blocks": "off",

    // `toHaveBeenCalledOnce` and `toHaveBeenCalledWith` say in two checks what
    // `toHaveBeenCalledExactlyOnceWith` says in one.
    "vitest/prefer-called-exactly-once-with": "error",

    // Off because `toHaveBeenCalledTimes(1)` and `toHaveBeenCalledOnce()` check the same.
    "vitest/prefer-called-once": "off",

    // Off because `toHaveBeenCalledOnce()` and `toHaveBeenCalledTimes(1)` check the same.
    "vitest/prefer-called-times": "off",

    // Off because often it only matters that a function was called, such as a callback without
    // arguments.
    "vitest/prefer-called-with": "off",

    // Off because it does not read types. `toBeGreaterThan` only takes numbers, so for `expect(end
    // > start).toBe(true)` with two dates or strings, its fix makes the test fail.
    "vitest/prefer-comparison-matcher": "off",

    // Off because the title then changes with the name of the function, and with it the names of
    // the snapshots.
    "vitest/prefer-describe-function-title": "off",

    // Off because a `for` loop around a test runs the same tests and keeps the types of the
    // values.
    "vitest/prefer-each": "off",

    // When `expect(status === 'paid').toBe(true)` fails, it says "expected false to be true".
    // `expect(status).toBe('paid')` says what the status was.
    "vitest/prefer-equality-matcher": "error",

    // Off because it asks for `expect.assertions(2)` in every test, a number to change with every
    // check. no-conditional-expect and valid-expect report the checks that may not run.
    "vitest/prefer-expect-assertions": "off",

    // Off because `expect(await load()).toBe(1)` and `await expect(load()).resolves.toBe(1)` check
    // the same.
    "vitest/prefer-expect-resolves": "off",

    // Off because `expect(typeof id).toBe('string')` already says what the type was when it fails.
    "vitest/prefer-expect-type-of": "off",

    // Off because the test runner decides when a hook runs, not its place in the file.
    "vitest/prefer-hooks-in-order": "off",

    // Off because an `afterAll` that cleans up reads well at the end, and runs at the same time
    // wherever it is.
    "vitest/prefer-hooks-on-top": "off",

    // With `vi.mock(import('./mail.js'))`, TypeScript checks the path and what the mock returns.
    // With a string, a file that was moved is no longer mocked, and nothing says so.
    "vitest/prefer-import-in-mock": "error",

    // Off because a project that turns the globals of Vitest on does not need the import, and
    // TypeScript reports it when one is missing.
    "vitest/prefer-importing-vitest-globals": "off",

    // Off because a title that starts with a capital letter reads just as well, and often starts
    // with a name such as `GET`.
    "vitest/prefer-lowercase-title": "off",

    // Off because `mockResolvedValue(createId())` runs `createId` once, and `mockImplementation(()
    // => Promise.resolve(createId()))` runs it for every call.
    "vitest/prefer-mock-promise-shorthand": "off",

    // Off because `mockReturnValue(createUser())` gives the same object for every call, and
    // `mockImplementation(() => createUser())` a new one each time.
    "vitest/prefer-mock-return-shorthand": "off",

    // Off because a failure shows the line of the snapshot, so a name for each is only needed when
    // you read the snapshot file by itself.
    "vitest/prefer-snapshot-hint": "off",

    // Off because `spyOn` throws when the property is not there yet, such as `URL.createObjectURL`
    // in jsdom, where assigning a mock is right.
    "vitest/prefer-spy-on": "off",

    // Off because `expect(screen.getByText('Saved')).toBeTruthy()` checks that something is there,
    // and `toBe(true)` would be wrong.
    "vitest/prefer-strict-boolean-matchers": "off",

    // Off because `toEqual` leaves out properties that are `undefined`, and most tests do not care
    // about these. Use `toStrictEqual` where they matter.
    "vitest/prefer-strict-equal": "off",

    // Off because for a string or a number, `toEqual` and `toBe` check the same, and a failure
    // says the same.
    "vitest/prefer-to-be": "off",

    // Off because `toBeFalsy` also passes for `0`, `''` and `undefined`, so `toBe(false)` checks
    // more.
    "vitest/prefer-to-be-falsy": "off",

    // Off because `toBeObject()` is only a shorter way to write `toBeTypeOf('object')`.
    "vitest/prefer-to-be-object": "off",

    // Off because `toBeTruthy` also passes for `1` and `'false'`, so `toBe(true)` checks more.
    "vitest/prefer-to-be-truthy": "off",

    // When `expect(roles.includes('admin')).toBe(true)` fails, it says "expected false to be
    // true". `expect(roles).toContain('admin')` shows the list.
    "vitest/prefer-to-contain": "error",

    // When `expect(send.mock.calls).toHaveLength(2)` fails, it talks about an array.
    // `expect(send).toHaveBeenCalledTimes(2)` says how often the function was called.
    "vitest/prefer-to-have-been-called-times": "error",

    // When `expect(users.length).toBe(2)` fails, it only shows two numbers.
    // `expect(users).toHaveLength(2)` also shows what is in the list.
    "vitest/prefer-to-have-length": "error",

    // Off because expect-expect and no-disabled-tests already report an empty test.
    "vitest/prefer-todo": "off",

    // `sendMail as Mock` drops the types of the function, so a mock can return anything.
    // `vi.mocked(sendMail)` keeps them.
    "vitest/prefer-vi-mocked": "error",

    // `expect.poll` gives a promise. Without `await` the test ends before it has checked anything.
    "vitest/require-awaited-expect-poll": "error",

    // Off because it reports every call outside a hook, such as one that creates the app that all
    // the tests share.
    "vitest/require-hook": "off",

    // When tests run at the same time, the global `expect` does not know which of them a snapshot
    // belongs to. Use the `expect` that the test function is given.
    "vitest/require-local-test-context-for-concurrent-snapshots": "error",

    // Off because it reports every `vi.fn()` without a type, also where the test only asks whether
    // it was called.
    "vitest/require-mock-type-parameters": "off",

    // Off because Vitest already stops a test after five seconds, and the config can change that
    // for all of them.
    "vitest/require-test-timeout": "off",

    // Off because often a test only asks whether bad input is refused, as in `expect(() =>
    // parse('')).toThrow()`. A message then only ties the test to its words.
    "vitest/require-to-throw-message": "off",

    // Off because a small test file does not need a `describe` around its tests.
    "vitest/require-top-level-describe": "off",

    // Off because it checks nothing when the plugin cannot find
    // `@typescript-eslint/eslint-plugin`, and says nothing about it.
    // `@typescript-eslint/unbound-method` is off in test files instead.
    "vitest/unbound-method": "off",

    // Off because Vitest gives the function of `describe` a `test` to use, and the rule reports
    // that parameter. TypeScript already reports one that is wrong.
    "vitest/valid-describe-callback": "off",

    // `expect(isPaid(order))` without a matcher checks nothing, and a `rejects` or `resolves` that
    // is not awaited fails after the test has passed. A message as the second argument is allowed.
    "vitest/valid-expect": ["error", { "maxArgs": 2 }],

    // An `expect` in a `.then` or `.catch` that is neither awaited nor returned runs after the
    // test has passed, or never.
    "vitest/valid-expect-in-promise": "error",

    // An empty title leaves a failure without a name. A title does not have to be a string
    // literal: it may come from a variable, and `describe` takes a function or a class.
    "vitest/valid-title": ["error", { "allowArguments": true, "ignoreTypeOfDescribeName": true }],

    // Off because `it.todo` is a note about a test that is still to be written, and the report
    // counts it.
    "vitest/warn-todo": "off",

    // `"red" === color` reads backwards. That order was meant to prevent one mistake, typing `=`
    // instead of `===`, and no-cond-assign already reports it.
    "yoda": "error"
  }
};

// The presets do not register these themselves: ESLint refuses a plugin that two configs hold as
// different objects, so the config of the project registers each one once.
export const plugins = {
  '@typescript-eslint': typescriptEslint.plugin,
  'import-x': eslintPluginImportX,
  'promise': eslintPluginPromise,
  'unicorn': eslintPluginUnicorn,
  'n': eslintPluginN,
  'vitest': eslintPlugin,
};

export default [
  // ESLint does not read .gitignore by itself, so it would check what a build writes.
  includeIgnoreFile(fileURLToPath(new URL('.gitignore', import.meta.url))),
  { ignores: ['**/*.refined.*'] },
  {
    ...refined,
    files: ["**/*.{cjs,cts,js,jsx,mjs,mts,ts,tsx}"],
    languageOptions: {
      ...refined.languageOptions,
      parser: typescriptEslint.parser,
      // typescript-eslint guesses this folder from the config that loads it, and stops when a shared
      // config has loaded it from another folder.
      parserOptions: {
        ...refined.languageOptions.parserOptions,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    settings: {
      ...refined.settings,
      'import-x/resolver-next': [createTypeScriptImportResolver()],
    },
  },
  // A JavaScript file and the config of ESLint are usually in no tsconfig.json, and a code block in
  // Markdown never is. typescript-eslint stops at a file that is in none when it has to read types. So
  // the rules that read types are off there.
  { ...typescriptEslint.configs.disableTypeChecked, files: ["**/*.{cjs,js,jsx,mjs}","eslint.config.*","**/*.md/**"] },
  {
    // A test passes a method on by itself to check its mock, as in
    // `expect(mailer.send).toHaveBeenCalled()`. It is not called there, so it needs no `this`.
    "files": ["**/*.{spec,test}.*", "**/__tests__/**"],
    "rules": {
      "@typescript-eslint/unbound-method": "off"
    }
  },
  {
    // Off because Node runs a JavaScript file in a CommonJS package as CommonJS, so `require` and
    // `module.exports` are the right way to load and export there, and `import` and `export` stop
    // with a syntax error in a `.cjs` file. A TypeScript file is still reported: it is written
    // with `import` and `export`, and the compiler turns them into `require`.
    "files": ["**/*.{cjs,js}"],
    "rules": {
      "@typescript-eslint/no-require-imports": "off",

      "import-x/no-commonjs": "off"
    }
  },
];
