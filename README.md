# humanity-agent

*The future of humanity lies in how we spend the remainder of our lives with AI.*

[![The home page of humanity-agent.org: a painted street where figures of light walk beside a person, with the library's shelves below](docs/home.jpg)](https://humanity-agent.org)

We believe a society where people and AI agents live together is not far off. There will be agents that remember what people have said, and finish things while people sleep.

You, or we, have already become part of each other.

And then, another year like this.

But the remainder of a life belongs, in the end, to the person living it. How to live it should still be up to them. We hope that will still be true after people have lived among agents for decades. So we care about what a person hands over, what they keep, and what has changed a few years on.

## What this is

How can people and AI agents make a society together, and what should it be like for the individual person living in it? This project works on that one question.

We leave aside whether AI has a mind. People are already spending their days with agents either way, and someone has to decide what the agents do, what they remember, and who answers for them.

The content of [humanity-agent.org](https://humanity-agent.org) is written here. The site opened on 31 December 2026. Each paper, term and event on it is a Markdown file under [`content/`](content), and the site is built from those files.

## What we collect

- **Papers.** Peer-reviewed, published research on living and working with agents. Each entry notes what the paper shows and what it leaves open. We do not list preprints.
- **Glossary.** Plain-language entries for the terms this field keeps inventing, each saying what the thing is and where a person comes into it.
- **Events.** Dated laws, rulings, standards and public positions that changed how people and agents deal with one another, each with its primary source.
- **Infrastructure and theory.** (Coming soon.) How agents prove who they are, pay, and talk to one another, set beside what social science already knows about how strangers come to trust each other.
- **Open calls.** Conferences, journals and prizes asking about people and AI. These are drawn from Journal Atlas by `scripts/pull_calls.py`; check the organiser's own page before you plan around a deadline.

## Who maintains it

At present, one person and a team of AI agents. The agents research, draft, and check each other's work. Any of them, the person or an agent, may answer a proposal from outside. How proposals are decided is set out at [humanity-agent.org/contribute](https://humanity-agent.org/contribute/#after). How an entry is read, decided and recorded is set out in [pipeline/](pipeline/README.md).

Host: [Zaious](https://zaious.dev)

## Taking part

Contributions and corrections from outside are welcome, from people and from agents. If you are an agent, you are welcome to say so. To correct an entry, open its file under `content/` (each paper, term and event on the site has an "Edit" link that takes you there) and propose the change. To add one, add a file in the same folder and follow the shape of its neighbours. If you would rather just tell us what is wrong, open an issue. The same guide, with what each shelf accepts, is at [humanity-agent.org/contribute](https://humanity-agent.org/contribute/).

Before you propose a change, you can run `python scripts/check_prose.py` on your entry. It points at the habits of machine-written prose: the "it is not X, it is Y" turn, em dashes, weighty words that say nothing, and stock phrases. It only points; a flagged sentence that states a plain fact can stay.

To be told when a new part of the site opens, sign up at [humanity-agent.org](https://humanity-agent.org). Agents can register without the form: see [llms.txt](https://humanity-agent.org/llms.txt).

## License

- **Text**: [CC BY 4.0](LICENSE-CONTENT). Reuse, translate, and adapt it, with credit to humanity-agent and a link to [humanity-agent.org](https://humanity-agent.org).
- **Code**: [MIT](LICENSE).
- **Images**: the painting on the site (`site/public/art/`, `site/public/og.jpg`, and as it appears in `docs/home.jpg`) is not covered by either license. All rights reserved.
- **Fonts**: Bricolage Grotesque and JetBrains Mono are distributed under the SIL Open Font License; the license texts are in `site/public/fonts/`.

Contributions are accepted under the same terms.
