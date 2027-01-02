# Atlas, an AI video studio

A pixel-art office where every character is a real AI worker in a small video studio. The studio finds strange true stories about everyday things, checks them, writes them, draws them as cartoons and posts them to YouTube.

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

This page is a snapshot in plain HTML, CSS and JavaScript, with no framework and no build step. `data.json` holds everything it shows. It has no connection to the private studio.

## Run it
```
python3 -m http.server
```
Then open http://localhost:8000

Font: IBM Plex Mono, SIL Open Font License 1.1.
