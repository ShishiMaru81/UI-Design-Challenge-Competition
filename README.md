# BDRIS · জন্ম নিবন্ধন তথ্য সংশোধন

**Government Hackathon · UI Design Challenge · Bangladesh**

How can someone correct a name on a birth registration record from a phone? This Bangla-first redesign of Bangladesh’s Birth and Death Registration Information System (BDRIS) follows that task from the citizen services homepage to a sample submission.

[View the presentation](Phase-3B/BDRIS%20-%20UI%20Design%20Challenge.pdf) · [Explore the prototype](Phase-3B/Prototype/) · [Download the design system](BDRIS-Design-System-v1.zip)

![Desktop homepage for finding citizen services in Bangla](Phase-3B/Screens/Desktophome.png)

## Try the correction flow

1. Download and extract the [project ZIP](https://github.com/ShishiMaru81/UI-Design-Challenge-Competition/archive/refs/heads/main.zip). Open [Phase-3B/Prototype/Preview.html](Phase-3B/Prototype/Preview.html) locally in a browser.
2. Choose **Mobile** or **Desktop**. Start from নাগরিক সেবা and find the birth registration correction service. Use **Show targets** to highlight clickable areas.
3. Look up the sample record, edit the name, add supporting evidence and review the changes. Follow the sample verification step through confirmation. Select **Restart** to try the other layout.

This is an independent design concept for the challenge. It uses sample records and does not submit applications to a government service. Please use only the sample data.

| Find the record | Correct the details | Attach evidence | Confirm submission |
|:---:|:---:|:---:|:---:|
| ![Registration lookup](Phase-3B/Prototype/Mobilelookup.png) | ![Correction form](Phase-3B/Prototype/Mobileedit.png) | ![Document selection](Phase-3B/Prototype/Mobilefile.png) | ![Sample confirmation](Phase-3B/Prototype/Mobiledone.png) |

## What to look for

- **Finding a service.** The homepage gives residents a place to search in Bangla and consult [frequently asked questions](Phase-3B/Screens/FAQ.png) before starting.
- **Catching mistakes.** The prototype includes incomplete information, a saved attachment and a [review screen](Phase-3B/Prototype/Desktopreview.png) so applicants can check their request before submitting.
- **Readability.** The [design system](BDRIS/) includes Noto Sans Bengali, Roboto, icons and reusable color values in [CSS](BDRIS/tokens.css) and [JSON](BDRIS/tokens.json). All 96 color pairs in the [contrast report](BDRIS/contrast.csv) meet their listed thresholds.

## Open the editable designs

Download the relevant file and import it into Figma.

| File | Contents |
|---|---|
| [Homepage and correction screens](Phase-3B/Screens/BDRIS%20A1.4%20%2B%20B2.4.fig) | Desktop and mobile layouts for the two core screens |
| [Interactive prototype](Phase-3B/Prototype/BDRIS%20Phase%203B.fig) | Connected screens, alternate states and verification steps |

## Design process

Start with the [wireframes](Wireframes/), then compare [homepage](Homepage/) and [correction form](Correction/) alternatives. [Phase 1D](Phase-1D/) includes before-and-after comparisons and narrow layouts at 320 and 360 pixels. [Phase 2](Phase-2/) and [Phase 3A](Phase-3A/) preserve earlier prototypes leading to [Phase 3B](Phase-3B/).

The [source folder](Wireframes/source/) contains generation scripts and design checks. [Font and icon licenses](BDRIS/assets/licenses/) are included with the assets.
