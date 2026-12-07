import { reduceSnapshots } from "../transformers/compact-snapshot-reducer";
import { compactSnapshotTransformer } from "../transformers/compact-snapshot-transformer";
import { semanticSnapshotTransformer } from "../transformers/semantic-snapshot-transformer";
import type { NodeSnapshot } from "../types/snapshot";
import type {
  DefaultSnapshotTransformer,
  RoleBasedSnapshotTransformer,
  RoleBasedSnapshotTransformers,
} from "../types/transformer";
import { unwrapSingleItem } from "../utils/array";
import type { FilterPredicate } from "../utils/filter";
import { filter } from "../utils/filter";

interface SnapshotSerializerOptions {
  filter?: FilterPredicate;
  recurseFilter?: boolean;
  transformers?: RoleBasedSnapshotTransformers;
  defaultTransformer?: DefaultSnapshotTransformer;
  compact?: boolean;
}

export class SnapshotSerializer {
  private readonly filter?: FilterPredicate;
  private readonly recurseFilter: boolean;
  private readonly transformers: RoleBasedSnapshotTransformers;
  private readonly defaultTransformer: DefaultSnapshotTransformer;
  private readonly compact: boolean;

  public constructor(options: SnapshotSerializerOptions = {}) {
    this.filter = options.filter;
    this.recurseFilter = options.recurseFilter ?? false;
    this.transformers = { ...options.transformers };
    this.compact = options.compact ?? false;
    this.defaultTransformer =
      options.defaultTransformer ??
      (this.compact ? compactSnapshotTransformer : semanticSnapshotTransformer);
  }

  public transform(snapshots: Array<NodeSnapshot>): unknown {
    const filteredSnapshots = this.filterSnapshots(snapshots);
    const reducedSnapshots = this.compact
      ? reduceSnapshots(filteredSnapshots)
      : filteredSnapshots;
    const transformedSnapshots = reducedSnapshots.map(
      this.transformSnapshotRecursive,
    );

    return unwrapSingleItem(transformedSnapshots);
  }

  private filterSnapshots(snapshots: Array<NodeSnapshot>): Array<NodeSnapshot> {
    if (this.filter === undefined) {
      return snapshots;
    }

    return filter({
      predicate: this.filter,
      snapshots,
      recurse: this.recurseFilter,
    });
  }

  private readonly boundDefaultTransformer = (
    snapshot: NodeSnapshot,
  ): unknown =>
    this.defaultTransformer(snapshot, {
      transform: this.transformSnapshotRecursive,
    });

  private readonly transformSnapshotRecursive = (
    snapshot: NodeSnapshot,
  ): unknown => {
    const transformer = this.transformers[snapshot.role] as
      | RoleBasedSnapshotTransformer
      | undefined;

    if (transformer !== undefined) {
      return transformer(snapshot, { transform: this.boundDefaultTransformer });
    }

    return this.defaultTransformer(snapshot, {
      transform: this.transformSnapshotRecursive,
    });
  };
}
