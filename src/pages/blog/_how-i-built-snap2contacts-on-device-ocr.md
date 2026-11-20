---
layout: ../../layouts/BlogPost.astro
title: "How I built Snap2Contacts: turning screenshots into contacts with on-device OCR"
description: "The architecture behind Snap2Contacts, an Android app that reads names and phone numbers from screenshots using Google ML Kit, without uploading your images anywhere."
pubDate: "2026-11-21"
tags: ["Android", "Kotlin", "ML Kit", "OCR"]
draft: true
---

<!-- REVIEW BEFORE PUBLISHING (then rename the file without the leading "_" and set draft: false): read this through, fix anything that isn't how you actually did it,
     add 1–3 screenshots from the app (put them in /public and use ![description](/file.png)),
     then change draft: true to draft: false. -->

Every week someone sends me a screenshot of a list of names and phone numbers: a WhatsApp group, a
contact card, a page from a register. Saving those contacts by hand means switching between the gallery
and the dialer, typing ten digits at a time, and hoping you didn't swap two numbers. Snap2Contacts was my
answer to that: pick a screenshot, check what the app found, and save the contacts in one go.

This article walks through how the app works and the problems I ran into on the way to the Play Store.

## Why on-device OCR

The first decision was where the text recognition should happen. Cloud OCR APIs are accurate, but they
mean uploading a user's screenshot, and screenshots of contact lists are full of other people's personal
data. I didn't want that data to leave the phone.

Google's **ML Kit Text Recognition** runs entirely on the device. The model ships with the app (or is
downloaded once through Google Play services), recognition works offline, and the image never goes to a
server. For a contacts app, that was the deciding factor. Working in banking has made me careful about
personal data, and "nothing leaves your phone" is a promise that is easy to explain to users.

## The basic pipeline

The flow inside the app is short:

1. The user picks an image from the gallery.
2. ML Kit reads every block of text in the image, with its position.
3. The app finds the phone numbers and works out which name belongs to each one.
4. The user reviews the list, edits anything that's wrong, and saves.

The recognition step itself is only a few lines of Kotlin:

```kotlin
val recognizer = TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS)
val image = InputImage.fromFilePath(context, imageUri)

recognizer.process(image)
    .addOnSuccessListener { result -> parseContacts(result) }
    .addOnFailureListener { e -> showError(e) }
```

The interesting work is in `parseContacts`. ML Kit returns a hierarchy of **text blocks**, **lines**, and
**elements**, and each one has a bounding box. The text is correct far more often than the structure is.

## The hard part: matching names to numbers

My first version simply read lines in order and assumed that a name was followed by its number. That
works on a clean contact card. It falls apart on a real WhatsApp screenshot, where the name, the number,
the "last seen" text, and the profile picture all sit on one visual row, and ML Kit may return them as
separate blocks in an order that doesn't match what you see.

The fix that made the app reliable was to stop trusting the order of the text and start trusting its
**position**:

- Take every recognised line and its bounding box.
- Group lines into visual rows by their vertical centre, allowing a small tolerance because text on the
  same row is rarely perfectly aligned.
- Inside each row, find the part that looks like a phone number, and treat the remaining text as the
  name candidate.

This row-matching logic is where I found the most serious bug in the app before launch: with certain
layouts, a number was being paired with the name from the row above it. Every contact in the list was
shifted by one. The cause was a tolerance that was too tight for screenshots taken at different font
sizes. Making the tolerance proportional to the line height, rather than a fixed number of pixels, fixed
it across every test screenshot I had.

## Recognising phone numbers

OCR output is messy. Spaces appear inside numbers, a zero becomes the letter O, and country codes come
with or without a plus sign. Before matching, I normalise each candidate:

- remove spaces, dashes, and brackets
- map look-alike characters (O → 0, l → 1) only inside sequences that are otherwise digits
- accept numbers with or without a country code, then check the digit count

Normalising first and validating second kept the regular expressions simple, and made it easy to add
rules for other countries later.

## Letting the user stay in control

OCR will never be perfect, so the app never saves anything silently. Every detected contact appears in a
review list where it can be edited or unticked. Saving uses the standard Android contacts flow, so
contacts land in the user's normal address book and sync wherever they already sync.

## Small UI lessons

Two smaller problems taught me something about Android UI:

- **System bars overlapping content.** On some phones the navigation bar covered a button at the bottom
  of a screen. The fix was to handle window insets properly so the layout pads itself above the system
  bars, instead of assuming a fixed screen height.
- **Branding without image assets.** The scanning logo is drawn on a `Canvas` in code rather than shipped
  as images, which keeps it sharp on every screen density and made it easy to animate.

## Launch and what came next

Snap2Contacts is live on Google Play. After launch I expanded the list of countries where it's available,
which mostly meant checking that phone number handling worked for each region's formats.

If you deal with contact screenshots regularly, you can
[try Snap2Contacts on Google Play](https://play.google.com/store/apps/details?id=com.snap2contacts). If you
have a screenshot it gets wrong, I'd like to hear about it through the [contact page](/contact). Those are
the cases that make the parser better.
