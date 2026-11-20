---
# HOW TO WRITE A NEW ARTICLE
# 1. Copy this file in the same folder and rename it, e.g. how-i-built-snap2contacts.md
#    (the file name becomes the URL: /blog/how-i-built-snap2contacts).
#    Files starting with "_" (like this one) are never published.
# 2. Fill in the fields below and write the article under the second "---".
# 3. Set draft: false when it's ready. Push to GitHub / redeploy on Vercel.
#    Drafts are kept as _name.md so they never become pages; to publish one,
#    remove the leading "_" from the file name AND set draft: false.
#    The Blog link in the menu, the blog list, and the sitemap update automatically.
layout: ../../layouts/BlogPost.astro
title: "Your article title"
description: "One or two sentences that sum up the article. Shown in Google results and on the blog list."
pubDate: "2026-11-20"
tags: ["Android", "Kotlin"]
draft: true
---

Start with a short intro: what problem this article solves and who it's for.

## A clear section heading

Write in your own words, from your own experience. AdSense reviewers look for content that is original and
useful, so explain *what you did*, *why*, and *what you learned*. Aim for 800+ words.

- Use lists for steps or key points
- Add screenshots from your own projects (put images in /public and use `![alt text](/image-name.png)`)

```kotlin
// Code blocks work too
val recognizer = TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS)
```

## Wrap-up

Summarise the takeaway, and link to related pages, e.g. [Snap2Contacts on Google Play](https://play.google.com/store/apps/details?id=com.snap2contacts).

<!--
ARTICLE IDEAS (from your own projects):
- How I built Snap2Contacts: on-device OCR with Google ML Kit
- Extracting phone numbers from messy OCR text: regex lessons learned
- Publishing my first app on Google Play: what I wish I'd known
- Dragon King devlog #1: designing real-time dragon combat in Unity
- Building elemental boss raids in Unity: state machines in C#
- Rendering a Unity 3D character inside an Android app
- Why on-device processing matters for privacy in finance apps
- What leading a team in banking taught me about shipping software
- Balancing a day job in banking with indie game development
- AI in banking: where it helps and where humans must stay in charge (expand the essay on the home page)
-->
