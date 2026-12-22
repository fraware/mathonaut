# How the diagrams work

Three different relationships determine what appears next to what in Mathonaut. A route through the subject map suggests related reading. A connection between models suggests an experiment. A line in a proof identifies a premise used by a particular argument.

## Subject map

[relations.js](docs/relations.js) groups the entries in [msc.json](docs/msc.json) by the first two characters of their MSC codes. The bundled snapshot contains 3,114 directed references. Of these, 2,628 cross field boundaries and form 567 unordered field pairs. These counts describe the extracted snapshot. See [data provenance](NOTICES.md) for the source and edits.

Each pair with $m$ directed references in either direction has cost

$$
w(m) = 1 / \sqrt{1 + \log_2 m}.
$$

The weighted route minimizes the sum of these costs. A field with many entries can attract more references, so a short route may reflect editorial coverage. **Fewest hops** instead gives every pair cost one. Both methods allow travel in either direction. The reference panel preserves the direction of each source entry.

The layout iteratively fits three-dimensional positions to shortest-path distances with inverse-square weights. Perspective, rotation and the limited number of dimensions all affect what looks close. **Hop layers** places the selected field at the center and makes radius proportional to the minimum number of links. Within a field, branch positions blend a spacing pattern with the directions of outgoing references.

## Interactive models

The 15 models use 21 curated, equally weighted links. Ten models are available initially. The remaining five are tied to the following experiments.

| Experiment | Model | Mathematical idea |
| --- | --- | --- |
| Pluck the string at its center | Overtones | A centered pluck suppresses even modes |
| Set the bloom angle to 120 degrees | The Trinity | Three rotations under composition |
| Rotate the projected hypercube by 90 degrees | The Lantern | Distance in the four-dimensional cube graph |
| Build a four-bit path with two ones | Pascal | Counting paths with a fixed endpoint |
| Predict how many five-bit paths have two ones | The Rain | Binomial probabilities |

The string visualization uses 12 modes and slows the motion for inspection. The Horizon illustrates a sample orbit without gravitational lensing. The path lab computes probabilities for independent tosses with a common probability of heads. Bar heights use floating-point arithmetic. The falling particles are illustrative.

The browser stores progress locally when storage is available. A shared path link encodes the bit string and heads percentage. It omits discovery and visit history.

## Proof dependencies

The diagram gives two arguments for Pascal’s identity for integers $n \geq 2$ and $1 \leq k < n$.

$$
\binom{n}{k} = \binom{n-1}{k-1} + \binom{n-1}{k}.
$$

The first argument splits subsets by membership of one distinguished element. The second counts ordered selections, divides by the number of orderings and simplifies the resulting factorial expressions. Each step requires every premise in at least one of its input groups. Vertical depth follows the longest chain of prerequisites.

Removing a node disables the displayed derivations that require it. This is a dependency demonstration. It cannot certify a proof or establish that no other argument exists.

## Repeated entries in Pascal’s triangle

The [search](docs/voyage.js) accepts integer targets from 2 through 999,999. Row and column indices start at zero. For target $t$, every interior entry in row $n$ is at least $n$, so no row beyond $t$ can contribute. For fixed $k \geq 1$, the column strictly increases with $n$. The search uses integer arithmetic and binary search on $2k \leq n \leq t$. It stops when the increasing central coefficients exceed the target. Reflection supplies the other half of the triangle, counting the center once.

For 3003, the rows are 14, 15, 78 and 3003, each contributing two positions. A finite search cannot decide whether a uniform bound exists. For research context, see [the interior result](https://arxiv.org/abs/2106.03335) and [the representation-theory preprint](https://arxiv.org/abs/2610.00572).
