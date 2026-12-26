import { semanticSnapshotTransformer } from "../transformers/semantic-snapshot-transformer";
import type { SnapshotReducer } from "../types/reducer";
import type { GenericElementSnapshot, NodeSnapshot } from "../types/snapshot";
import type {
  DefaultSnapshotTransformer,
  RoleBasedSnapshotTransformer,
  RoleBasedSnapshotTransformers,
} from "../types/transformer";
import { unwrapSingleItem } from "../utils/array";
import type { FilterPredicate } from "../utils/filter";
import { filter } from "../utils/filter";
import { isTextSnapshot } from "../utils/guards";

interface SnapshotSerializerOptions {
  filter?: FilterPredicate;
  recurseFilter?: boolean;
  reducers?: Array<SnapshotReducer>;
  transformers?: RoleBasedSnapshotTransformers;
  defaultTransformer?: DefaultSnapshotTransformer;
}

export class SnapshotSerializer {
  private readonly filter?: FilterPredicate;
  private readonly recurseFilter: boolean;
  private readonly reducers: Array<SnapshotReducer>;
  private readonly transformers: RoleBasedSnapshotTransformers;
  private readonly defaultTransformer: DefaultSnapshotTransformer;

  public constructor(options: SnapshotSerializerOptions = {}) {
    this.filter = options.filter;
    this.recurseFilter = options.recurseFilter ?? false;
    this.reducers = options.reducers ?? [];
    this.transformers = { ...options.transformers };
    this.defaultTransformer =
      options.defaultTransformer ?? semanticSnapshotTransformer;
  }

  public transform(snapshots: Array<NodeSnapshot>): unknown {
    const filteredSnapshots = this.filterSnapshots(snapshots);
    const reducedSnapshots = this.reduceSnapshots(filteredSnapshots, undefined);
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

  private reduceSnapshots(
    snapshots: Array<NodeSnapshot>,
    parent: GenericElementSnapshot | undefined,
  ): Array<NodeSnapshot> {
    if (this.reducers.length === 0) {
      return snapshots;
    }

    const snapshotsWithReducedChildren = snapshots.map((snapshot) => {
      if (isTextSnapshot(snapshot)) {
        return snapshot;
      }

      return {
        ...snapshot,
        children: this.reduceSnapshots(snapshot.children, snapshot),
      };
    });

    return this.reducers.reduce(
      (reducedSnapshots, reducer) => reducer(reducedSnapshots, parent),
      snapshotsWithReducedChildren,
    );
  }

  private readonly transformSnapshotRecursive = (
    snapshot: NodeSnapshot,
  ): unknown => {
    const transformer = this.transformers[snapshot.role] as
      | RoleBasedSnapshotTransformer
      | undefined;

    if (transformer !== undefined) {
      return transformer(snapshot, {
        transform: this.createRoleBasedTransform(snapshot),
      });
    }

    return this.defaultTransformer(snapshot, {
      transform: this.transformSnapshotRecursive,
    });
  };

  /**
   * Applies role-based transformers to descendants of the transformed snapshot,
   * and the default transformer to any other snapshot, e.g. the transformed
   * snapshot itself or a modified copy of it, so that it never recurses
   * infinitely
   */
  private createRoleBasedTransform(
    transformedSnapshot: NodeSnapshot,
  ): (snapshot: NodeSnapshot) => unknown {
    let descendants: Set<NodeSnapshot> | undefined;

    return (snapshot) => {
      descendants ??= collectDescendants(transformedSnapshot);

      if (descendants.has(snapshot)) {
        return this.transformSnapshotRecursive(snapshot);
      }

      return this.defaultTransformer(snapshot, {
        transform: this.transformSnapshotRecursive,
      });
    };
  }
}

function collectDescendants(snapshot: NodeSnapshot): Set<NodeSnapshot> {
  const descendants = new Set<NodeSnapshot>();
  const pending = isTextSnapshot(snapshot) ? [] : [...snapshot.children];

  for (let next = pending.pop(); next !== undefined; next = pending.pop()) {
    descendants.add(next);
    if (!isTextSnapshot(next)) {
      pending.push(...next.children);
    }
  }

  return descendants;
}
