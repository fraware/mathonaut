# Mathonaut

Mathonaut is a browser-based atlas of mathematics. You can trace connections between subjects, change a mathematical model and inspect the steps of a proof. The first guided example follows a counting problem through Pascal’s triangle to an open question about repeated numbers.

[Open Mathonaut](https://fraware.github.io/mathonaut/) · [Subject map](https://fraware.github.io/mathonaut/#universe) · [Contributing](CONTRIBUTING.md) · [Report an issue](https://github.com/fraware/mathonaut/issues/new/choose)

## An example to try

How many ways can five coin tosses produce exactly two heads?

1. [Open the path lab](https://fraware.github.io/mathonaut/#path=11000&heads=50). Change `11000` to `10100`. The path changes, but both sequences reach the same endpoint. Its label counts all ten paths that end there.
2. Select **See the proof**. Six paths end in 0 and four end in 1. Removing that last digit explains why the two numbers above 10 in Pascal’s triangle add up to 10.
3. [Compare two proofs](https://fraware.github.io/mathonaut/#dependencies). Remove **Split by a bit**. The argument using factorials still works. Now remove **Choose k of n** to see what the two arguments share.
4. [Find 3003 in Pascal’s triangle](https://fraware.github.io/mathonaut/#frontier). It appears eight times. Singmaster’s conjecture asks whether one fixed bound works for every integer greater than one.

[![Two paths from choosing k of n to Pascal’s identity. The left branch partitions subsets and the right branch counts orderings.](.github/proof.png)](https://fraware.github.io/mathonaut/#dependencies)

## Explore by subject

The [subject map](https://fraware.github.io/mathonaut/#universe) groups 6,603 entries from the project’s MSC2020 dataset into 63 fields. Use **Search** to find a topic by name or code. On the [route from category theory to probability](https://fraware.github.io/mathonaut/#connections), open **Map tools** and choose **References** to inspect the entries behind each connection.

The map approximates distances along classification links. The 15 interactive models use a separate set of teaching connections. Only the proof view shows logical dependencies, and its two arguments are hand-authored. See [how the diagrams work](METHODS.md) for the assumptions, limits and sources.

For the 3D models, open **Explore** on the [home screen](https://fraware.github.io/mathonaut/) and choose **Model library** or **Free flight**. WebGL is required for 3D flight. The subject map, path lab and proof remain available without it.

## Contribute

A useful contribution can start with one sentence that confused a learner, a counterexample, or an interaction that was difficult to use. You can [report a mathematical correction](https://github.com/fraware/mathonaut/issues/new?template=mathematics.yml), [report a usability problem](https://github.com/fraware/mathonaut/issues/new?template=experience.yml) or [propose an experiment](https://github.com/fraware/mathonaut/issues/new?template=experiment.yml). No code is required.

The [contributor guide](CONTRIBUTING.md) covers local setup, tests, review and where to make changes.

## Run locally

From the repository root, start a local server with Python 3.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory docs
```

Open [localhost on port 8000](http://127.0.0.1:8000/). The site needs no build step, API keys or package installation. GitHub Pages serves [docs](docs/) from the main branch.

## License and attribution

The [MIT license](LICENSE) covers Mathonaut’s original code only. The classification dataset, third-party library and media have separate terms. Check [Notices](NOTICES.md) before reusing them. [Citation metadata](CITATION.cff) is available for the software.
