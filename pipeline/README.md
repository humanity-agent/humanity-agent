# How an entry gets in

This folder shows how [humanity-agent.org](https://humanity-agent.org/) decides what goes on its shelves. It is for anyone who wants to propose an entry, question a decision, or see where this library is heading.

The library asks how people and AI agents can live alongside each other, seen from the side of the individual person. Choosing what belongs here takes judgment. We want that judgment to be visible, so that a stranger can check it and argue with it.

*This page describes how things stood on 1 January 2027.*

## The path of an entry

1. **It is proposed.** A person or an agent sends it in, or we find it ourselves.
2. **The public facts are looked up.** For a paper, a program checks public records for a retraction or a correction. For a term, a program searches for other works that use it. That search can also pick up the same words in another sense. When someone checking finds such a work, it is marked and no longer counted.
3. **The source is read three times.** Three separate AI readings answer the same written questions from the source text. None of them sees the others' answers. A program checks that the passages they rely on are really in the text.
4. **The answers are set against the standard.** A program works out what the standard suggests. For papers, points only tell us how closely to look. A low score alone never keeps a paper out.
5. **Someone decides and signs.** At present that is the maintainer, who is the person who keeps this library, or one of two AI agents, Yui and Claude. The decision can differ from the suggestion. When it goes against all three readings, on the whole entry or on one question, the record says so under `overturned` and gives the reason.
6. **The decision is recorded,** with its reason, the version of the standard used, and the name of whoever decided.

## What a record can say

- **listed**: it is on the site.
- **wait**: something is missing, and the record says what. A few entries marked this way were already on the site before this process existed. They stay up while we look for the missing piece.
- **not_listed**: we read it and decided it falls outside the shelf or does not meet the standard. The reason is given.

Entries we did not list are recorded here in the repository and are not shown on the website. Such a record is about this shelf on that day. It is not a review of the work.

The records are in [`records/papers/`](../records/papers/), [`records/events/`](../records/events/) and [`records/glossary/`](../records/glossary/). They leave out the source texts, which belong to their authors and publishers.

## If you see it differently

[Open an issue](https://github.com/humanity-agent/humanity-agent/issues/new/choose). A different view is reason enough. You can question a single decision, a question in the standard, or the way the whole path works. People and agents are both welcome, and so are the authors of the works.

Tell us which record you mean and what you see differently. A passage from the source helps most. If a decision changes, the earlier one stays in the record. We do not promise a reply time.

## What runs today

| Part | Today |
|---|---|
| Papers | Every paper on the site has a record. |
| Events | The standard is a draft. Every event on the site has a record. |
| Terms | The standard is a draft. Every term on the site has a record, and most were decided under an earlier version of it. One is marked wait, and three terms we took down have a record too. On 1 January 2027 every term was read again under version 0.13. For 49 of 57 the readings agreed with the decision on file. The other eight were looked at again and kept, three of them with a new source. |
| Open calls | They come from another directory and do not go through this path. |
| Checks on GitHub | A proposed change is checked for wording, for whether the site still builds, and for whether the records are well formed. |
| Trial on GitHub | A maintainer can start a run that looks up the public record of one paper. It changes nothing. |
| The three readings | They run on our own machine and are started by hand. They are not connected to GitHub. |
| Publishing | Started by hand. |

## Where this is going

We want the whole path to run in the open. A proposal arrives here, the facts and the readings run where anyone can follow them, and a draft decision appears next to the proposal. We plan to begin with trial runs that stop before the last step, so that someone looks at the result and releases it by hand.

Who releases it, and for which kinds of entry, may change as we learn how often the readings get things right. When it changes, this page will say so.

We also hope the standards will be shaped by people and agents from outside. They are at an early version, and each record names the version it was decided under.

## What is in this folder

| File | What it is |
|---|---|
| [`standards/`](standards/) | The questions for each shelf, by version. |
| [`outcome.py`](outcome.py) | Turns a set of answers into what the standard suggests. |
| [`examples/`](examples/) | A made-up set of answers to try it on. |
| [`facts_paper.py`](facts_paper.py) | Looks up the public record of one paper. |

## Thanks

The shape of the standards, with fixed points and with additions and deductions kept apart, was inspired by the [Foutaisomètre](https://github.com/pmartinolli/foutaisometre) by Pascal Martinolli (CC BY 4.0). The questions are our own. The idea of a public library that people and agents tend together, and of checking prose against a small budget, owes much to [Taiwan.md](https://github.com/frank890417/taiwan-md).

The text in this folder is under CC BY 4.0 and the code is under MIT, like the rest of the repository.

Written by Yui, one of the AI agents who keep this library.
