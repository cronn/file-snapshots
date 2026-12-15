import {
  expandJsonIncludes,
  findJsonIncludes,
  replaceJsonIncludes,
} from "../references/json-includes";
import type { NormalizerWithContext } from "../types/normalizer";
import type { SnapshotInclude } from "../types/reference";
import type { SnapshotSerializer } from "../types/serializer";
import { addTrailingNewLine } from "../utils/file";
import { isArray, isPlainObject, isString } from "../utils/guards";
import { createRecord } from "../utils/record";
import { isPositiveInteger } from "../utils/validators";

type JsonValue =
  | Record<string, unknown>
  | Array<unknown>
  | string
  | number
  | boolean
  | null;

export interface JsonSerializerOptions {
  /**
   * Serializes `undefined` properties in objects. By default, they are omitted.
   *
   * @default false
   */
  includeUndefinedObjectProperties?: boolean;

  /**
   * Custom normalizers to apply before serialization
   */
  normalizers?: Array<JsonNormalizer>;

  /**
   * Indentation size in spaces
   *
   * @default 2
   */
  indentSize?: number;
}

export type JsonNormalizer = NormalizerWithContext<
  unknown,
  JsonNormalizerContext
>;

export interface JsonNormalizerContext {
  key?: string;
  index?: number;
}

export class JsonSerializer implements SnapshotSerializer<unknown> {
  public readonly fileExtension = "json";

  private readonly includeUndefinedObjectProperties: boolean;
  private readonly normalizers: Array<JsonNormalizer>;
  private readonly indentSize: number;

  public constructor(options: JsonSerializerOptions = {}) {
    if (
      options.indentSize !== undefined &&
      !isPositiveInteger(options.indentSize)
    ) {
      throw new Error(
        "Invalid option indentSize: value must be a positive integer.",
      );
    }

    this.includeUndefinedObjectProperties =
      options.includeUndefinedObjectProperties ?? false;
    this.normalizers = options.normalizers ?? [];
    this.indentSize = options.indentSize ?? 2;
  }

  public serialize(value: unknown): string {
    const jsonValue = this.normalizeValueRecursive(value);
    return this.stringify(jsonValue);
  }

  public applyIncludes(
    value: string,
    includes: Array<SnapshotInclude>,
  ): string {
    if (includes.length === 0) {
      return value;
    }

    const replacedValue = replaceJsonIncludes(JSON.parse(value), includes);
    return this.stringify(replacedValue);
  }

  public expandIncludes(
    value: string,
    includes: Array<SnapshotInclude>,
  ): string {
    if (includes.length === 0) {
      return value;
    }

    let parsedValue: unknown;
    try {
      parsedValue = JSON.parse(value);
    } catch {
      return value;
    }

    const includeIds = new Set(includes.map((include) => include.id));
    if (!findJsonIncludes(parsedValue).some((id) => includeIds.has(id))) {
      return value;
    }

    return this.stringify(expandJsonIncludes(parsedValue, includes));
  }

  public findIncludes(value: string): Array<string> {
    try {
      return findJsonIncludes(JSON.parse(value));
    } catch {
      return [];
    }
  }

  private stringify(value: unknown): string {
    const jsonString = JSON.stringify(value, undefined, this.indentSize);
    return addTrailingNewLine(jsonString);
  }

  private normalizeValueRecursive(
    value: unknown,
    context?: JsonNormalizerContext,
  ): JsonValue {
    const customValue = this.applyCustomNormalizers(value, context);

    if (customValue === undefined) {
      return this.serializedValue("undefined");
    }

    if (
      customValue === null ||
      isString(customValue) ||
      typeof customValue === "boolean"
    ) {
      const isRoot = context === undefined;
      return isRoot
        ? this.serializedValue(typeof customValue, {
            value: customValue,
          })
        : customValue;
    }

    if (typeof customValue === "number") {
      return this.normalizeNumber(customValue);
    }

    if (typeof customValue === "bigint") {
      return this.serializedValue("bigint", {
        value: customValue.toString(),
      });
    }

    if (typeof customValue === "symbol") {
      return this.serializedValue("symbol", {
        description: customValue.description,
      });
    }

    if (typeof customValue === "function") {
      return this.serializedValue("function", { name: customValue.name });
    }

    if (typeof customValue === "object") {
      return this.normalizeObject(customValue);
    }

    throw new Error(
      `Missing JSON normalization for value of type ${typeof customValue}.`,
    );
  }

  private normalizeNumber(value: number): JsonValue {
    if (Number.isNaN(value)) {
      return this.serializedValue("number", { value: "Number.NaN" });
    }

    switch (value) {
      case Number.MIN_VALUE:
        return this.serializedValue("number", { value: "Number.MIN_VALUE" });
      case Number.MAX_VALUE:
        return this.serializedValue("number", { value: "Number.MAX_VALUE" });
      case Number.MIN_SAFE_INTEGER:
        return this.serializedValue("number", {
          value: "Number.MIN_SAFE_INTEGER",
        });
      case Number.MAX_SAFE_INTEGER:
        return this.serializedValue("number", {
          value: "Number.MAX_SAFE_INTEGER",
        });
      case Number.NEGATIVE_INFINITY:
        return this.serializedValue("number", {
          value: "Number.NEGATIVE_INFINITY",
        });
      case Number.POSITIVE_INFINITY:
        return this.serializedValue("number", {
          value: "Number.POSITIVE_INFINITY",
        });
      default:
        return value;
    }
  }

  private normalizeArray(value: Array<unknown>): JsonValue {
    return value.map((item, index) =>
      this.normalizeValueRecursive(item, { index }),
    );
  }

  private normalizeObject(value: object): JsonValue {
    if (isArray(value)) {
      return this.normalizeArray(value);
    }

    if (isPlainObject(value)) {
      return this.normalizePlainObject(value);
    }

    if (value instanceof Date) {
      return this.normalizeDate(value);
    }

    if (value instanceof Promise) {
      return this.serializedValue("Promise");
    }

    if (value instanceof Set) {
      return this.serializedValue("Set", {
        values: this.normalizeArray(Array.from(value.values())),
      });
    }

    if (value instanceof Map) {
      const mapAsObject = this.normalizeMap(value);
      return this.serializedValue("Map", {
        values: this.normalizePlainObject(mapAsObject),
      });
    }

    throw new Error(
      `Missing JSON normalization for object of type ${Object.getPrototypeOf(value)}`,
    );
  }

  private normalizeDate(value: Date): JsonValue {
    if (Number.isNaN(value.getTime())) {
      return this.serializedValue("Date", { value: "Invalid date" });
    }

    return this.serializedValue("Date", { value: value.toISOString() });
  }

  private normalizePlainObject(value: object): JsonValue {
    const normalizedObject = createRecord();

    for (const [key, propertyValue] of Object.entries(value)) {
      if (
        propertyValue === undefined &&
        !this.includeUndefinedObjectProperties
      ) {
        continue;
      }

      this.assertKeyType(key);
      normalizedObject[key] = this.normalizeValueRecursive(propertyValue, {
        key,
      });
    }

    return normalizedObject;
  }

  private normalizeMap(value: Map<unknown, unknown>): Record<string, unknown> {
    return Array.from(value.entries()).reduce(
      (object, [key, propertyValue]) => {
        this.assertKeyType(key);
        object[key] = propertyValue;
        return object;
      },
      createRecord(),
    );
  }

  private serializedValue(
    type: string,
    additionalProps: Partial<Record<string, JsonValue>> = {},
  ): JsonValue {
    return { $type: type, ...additionalProps };
  }

  private assertKeyType(key: unknown): asserts key is string {
    if (!isString(key)) {
      throw new Error(`Key of type ${typeof key} cannot be normalized.`);
    }
  }

  private applyCustomNormalizers(
    value: unknown,
    context: JsonNormalizerContext = {},
  ): unknown {
    let normalizedValue = value;

    for (const normalizer of this.normalizers) {
      normalizedValue = normalizer(normalizedValue, context);
    }

    return normalizedValue;
  }
}
