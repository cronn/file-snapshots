import { expect, test } from "vitest";

import { stringNormalizer } from "../normalizers/string-normalizer";
import {
  JsonSerializer,
  type JsonSerializerOptions,
} from "../serializers/json-serializer";
import { isString } from "../utils/guards";
import { type SerializerTestFn, testSerializer } from "../utils/test";

function jsonSerializerTest(
  value: unknown,
  options?: JsonSerializerOptions,
): SerializerTestFn {
  return testSerializer(new JsonSerializer(options), value);
}

test("undefined", jsonSerializerTest(undefined));
test("null", jsonSerializerTest(null));
test("boolean", jsonSerializerTest(true));
test("number", jsonSerializerTest(4711));
test("string", jsonSerializerTest("first line\nsecond line"));

test("Number.NaN", jsonSerializerTest(Number.NaN));
test("Number.MIN_VALUE", jsonSerializerTest(Number.MIN_VALUE));
test("Number.MAX_VALUE", jsonSerializerTest(Number.MAX_VALUE));
test("Number.MIN_SAFE_INTEGER", jsonSerializerTest(Number.MIN_SAFE_INTEGER));
test("Number.MAX_SAFE_INTEGER", jsonSerializerTest(Number.MAX_SAFE_INTEGER));
test("Number.NEGATIVE_INFINITY", jsonSerializerTest(Number.NEGATIVE_INFINITY));
test("Number.POSITIVE_INFINITY", jsonSerializerTest(Number.POSITIVE_INFINITY));

test("BigInt", jsonSerializerTest(BigInt(1)));

test("Symbol", jsonSerializerTest(Symbol("description")));

test("Date", jsonSerializerTest(new Date("2000-01-01T12:34:56Z")));
test("invalid Date", jsonSerializerTest(new Date("invalid")));

test("Promise", jsonSerializerTest(Promise.resolve("async value")));

test(
  "object",
  jsonSerializerTest({
    stringValue: "value",
    booleanValue: true,
    numberValue: 4711,
    nullValue: null,
    undefinedValue: undefined,
    arrayValue: ["item1", "item2"],
    objectValue: {
      key: "value",
    },
  }),
);
test(
  "object with included undefined properties",
  jsonSerializerTest(
    {
      undefinedValue: undefined,
    },
    { includeUndefinedObjectProperties: true },
  ),
);
test(
  "object with __proto__ key",
  jsonSerializerTest(JSON.parse('{"before":1,"__proto__":"value","after":2}')),
);
test(
  "object with __proto__ key of type object",
  jsonSerializerTest(JSON.parse('{"__proto__":{"key":"value"}}')),
);
test("when object has __proto__ key, does not pollute prototypes", () => {
  const serialized = new JsonSerializer().serialize(
    JSON.parse('{"__proto__":{"polluted":true}}'),
  );

  expect(serialized).toBe(
    '{\n  "__proto__": {\n    "polluted": true\n  }\n}\n',
  );
  expect({}).not.toHaveProperty("polluted");
});

test(
  "array",
  jsonSerializerTest([
    "value",
    true,
    4711,
    null,
    undefined,
    ["item1", "item2"],
    {
      key: "value",
    },
  ]),
);

test("Set", jsonSerializerTest(new Set(["item1", "item2"])));

test(
  "Map",
  jsonSerializerTest(
    new Map([
      ["key1", "item1"],
      ["key2", "item2"],
    ]),
  ),
);
test(
  "Map with __proto__ key",
  jsonSerializerTest(new Map([["__proto__", "value"]])),
);

test(
  "function",
  jsonSerializerTest(function functionName(): string {
    return "value";
  }),
);

test(
  "arrow function",
  jsonSerializerTest((): string => {
    return "value";
  }),
);

test(
  "applies normalizers in order",
  jsonSerializerTest(
    {
      key: "v1",
    },
    {
      normalizers: [
        stringNormalizer((value) => value.replace("v1", "v2")),
        stringNormalizer((value) => value.replace("v2", "v3")),
      ],
    },
  ),
);

test(
  "passes context to normalizers",
  jsonSerializerTest(
    {
      array: ["item 1", "item 2"],
      object: {
        key: "value",
      },
    },
    {
      normalizers: [
        (value, context) => {
          if (!isString(value)) {
            return value;
          }

          if (context.key !== undefined) {
            return `${value} (key: ${context.key})`;
          }

          if (context.index !== undefined) {
            return `${value} (index: ${context.index})`;
          }

          return value;
        },
      ],
    },
  ),
);

test(
  "custom indentSize",
  jsonSerializerTest({ key: "value" }, { indentSize: 4 }),
);

test("when indentSize is no positive integer, throws error", () => {
  expect(() => new JsonSerializer({ indentSize: 0 })).toThrowError();
});
