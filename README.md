<p>!!TO ANY COMPANIES OR DEVELOPERS!!</p>
<p>If there is a game app, or anything you own that you would like credits to or be removed, please don't report me, I will remove the game ASAP without any problems. I am just a small developer trying to make people happy.</p>
j
<h1>Nooby</h1>
<p>Nooby is a games website with games, apps, movies, hacks, other projects, and a chatroom.</p>
<h2>NOTE: I am currently trying to get an official domain for Nooby! Stay tuned.</h2>
<a href="https://noobybackup.netlify.app/">https://noobybackup.netlify.app/</a>
<hr>
<a href="https://nooby-games.site/">https://nooby-games.site/</a>
<hr>
Major contributor!
<a href="https://gitlab.com/ekoerp1" target="_blank" >ekoerp1</a>
thank you!!

Want to contribute? Email me for instructions (if your adding hacks or games!)
## Star History

[![Star History Chart](https://api.star-history.com/svg?repos=Nooby-Games/Nooby&type=Date)](https://star-history.com/#Nooby-Games/Nooby&Date)

The site is growing (real)
Visitors currently:

<div align="center"><a href="https://www.free-website-hit-counter.com"><img src="https://www.free-website-hit-counter.com/zc.php?d=9&amp;id=1109&amp;s=2" border="0" alt=""></a><br><small><a href="https://www.free-website-hit-counter.com" title="Free Website Hit Counter"></a></small></div>


## Live Sites & Branch Previews

| Branch | Firebase Hosting | GitHub Pages |
| --- | --- | --- |
| `master` (production) | [Open production site](https://nooby-fc327.web.app) | [Open production site](https://agent-red-surplus.github.io/Nooby-Games/) |
| `Overhaul` (preview) | [Open Overhaul preview](https://nooby-fc327--p-afc827c8-amvk9z1h.web.app) | [Open Overhaul preview](https://agent-red-surplus.github.io/Nooby-Games/_previews/overhaul-afc827c8/) |
| `gh-pages` (published output) | Uses the production/branch preview deployed from its source branch | [Open published site](https://agent-red-surplus.github.io/Nooby-Games/) |

[View GitHub Actions deployments](https://github.com/Agent-Red-Surplus/Nooby-Games/actions). Each branch preview is updated when that branch is deployed. Firebase preview channels expire after 30 days and are refreshed by a later deployment.

## Managing announcements

Site announcements are managed in [`announcements.json`](announcements.json). No backend or cloud dashboard is required.

- Add another object inside the `announcements` array to publish another announcement.
- Give every announcement a unique, stable `id`. A visitor's dismissal is saved per ID in their browser.
- Use `title`, optional `date`, optional `message`, and optional `paragraphs`.
- A paragraph can be plain text, or an object with `text` and a `link` containing `label` and `href`.
- Optional `priority` sorts higher-priority announcements first.
- Optional `startsAt` and `endsAt` accept date strings; announcements outside that window are hidden.
- To make an announcement appear again for visitors who dismissed it, change its `id` when publishing the revised announcement.

The renderer uses text nodes for announcement copy and links, so announcement text is not interpreted as executable HTML. Dismissals are stored locally in the visitor's browser; announcements are loaded from the static JSON file on every page that includes `javascript/announcement.js`.
