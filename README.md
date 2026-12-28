# Atlas, an AI video studio

A pixel-art office where every character is a real AI worker in a small video studio. The studio finds strange true stories about everyday things, checks them, writes them, draws them as cartoons and posts them to YouTube.

**See it live: use the website link in the About box of this repository.**

![The studio](screenshot.png)

## What you can do
- Click a worker to see their job and the videos they worked on
- Read real numbers, counted from the studio's own records
- See recent activity and which finished videos are coming soon

## How it works
| Step | Who |
|---|---|
| Find true stories | A local Qwen model, running on a mini PC |
| Check the facts, write, animate, review | Claude agents |
| Post at noon and 6 PM, New York time | A small Python program |

The page is plain HTML, CSS and JavaScript, with no framework and no build step. `data.json` holds everything it shows; the studio renews it every 30 minutes on the `gh-pages` branch. Visitors never connect to the private studio.

## Run it
```
python3 -m http.server
```
Then open http://localhost:8000

Font: IBM Plex Mono, SIL Open Font License 1.1.
