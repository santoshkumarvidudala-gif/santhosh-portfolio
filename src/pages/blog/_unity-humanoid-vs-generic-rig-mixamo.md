---
layout: ../../layouts/BlogPost.astro
title: "Humanoid or Generic? Setting up an FBX character rig in Unity for Mixamo animations"
description: "What the Humanoid and Generic rig types in Unity actually do, when to use each, and how to get Mixamo animations working on your own FBX character."
pubDate: "2026-11-23"
tags: ["Unity", "Animation", "Mixamo"]
draft: true
---

<!-- REVIEW BEFORE PUBLISHING (then rename the file without the leading "_" and set draft: false): add your own experience (which model, what went wrong first) and
     a screenshot of the Rig tab / Avatar configuration, then change draft: true to draft: false. -->

When I imported the 3D model for my companion character Iva into Unity, the first question in the import
settings was one I didn't understand well: should the rig be **Humanoid** or **Generic**? I picked one,
the animations looked broken, and I spent an evening learning what the choice actually means.

This is the explanation I wish I'd had.

## Where the setting lives

Select the FBX file in the Project window, open the **Rig** tab in the Inspector, and look at
**Animation Type**. The options are None, Legacy, Generic, and Humanoid. For a modern character you will
almost always choose between the last two.

## What Generic means

With a **Generic** rig, Unity animates the bones exactly as they are named and arranged in your file. An
animation clip says "rotate the bone called `mixamorig:LeftArm` by this much", and that only works if
your model has a bone with that exact name and hierarchy.

Generic is the right choice when:

- the animations were made for this exact model and skeleton
- the character isn't human-shaped (a dragon, a car, a four-legged animal)
- you need precise control over bones that Unity's humanoid system doesn't know about

## What Humanoid means

With a **Humanoid** rig, Unity maps your bones onto its own standard human skeleton, called an
**Avatar**. Animations are stored against that standard skeleton, not against bone names. That's what
makes **retargeting** possible: an animation made for one human character can play on another human
character with a different skeleton.

Humanoid is the right choice when:

- the character is a person (two arms, two legs, a head)
- you want to use animations from Mixamo, the Asset Store, or another character
- you want features like foot IK and look-at

## Why Mixamo animations break

Mixamo exports skeletons whose bones are named `mixamorig:Hips`, `mixamorig:Spine`, and so on. If your
own model came from somewhere else and uses different bone names, then:

- **On Generic**, a Mixamo clip finds none of the bones it expects, so nothing moves, or only some parts
  move.
- **On Humanoid**, Unity has to map your bones to its Avatar. If that mapping is wrong, for example a
  twist bone mapped as the upper arm, the animation plays but the limbs bend in strange directions.

## A setup that works

This is the process that got my character animating correctly:

1. **Set Animation Type to Humanoid** and Avatar Definition to *Create From This Model*, then click
   *Apply*.
2. Click **Configure** and check the mapping. Every required bone (shown with a solid circle) should be
   green. If something is red or mapped to the wrong bone, drag the right bone from the hierarchy into
   the slot.
3. Make sure the model is in a **T-pose** in the configuration view. If it isn't, use
   *Pose → Enforce T-Pose*. A model that is imported in an A-pose and not corrected will hold its arms at
   the wrong angle in every animation.
4. **Import each Mixamo animation as Humanoid too**, with its Avatar created from its own file. Unity
   retargets between the two Avatars.
5. On each clip, check **Loop Time** for looping animations like idle and walk, and set the root motion
   options to match how you move the character.

If you download animations from Mixamo, uploading your own character first and downloading the
animations *for that character* avoids most mapping problems, because the clips come back already fitted
to your proportions.

## Quick reference

| Situation | Rig type |
| --- | --- |
| Human character, shared or Mixamo animations | Humanoid |
| Animations made for this exact skeleton | Generic |
| Non-human creature or object | Generic |
| Need foot IK / look-at | Humanoid |

Once the rig was right, the rest of the work — Animator Controllers, triggers, and transitions — went
smoothly. I wrote about that part in
[putting a Unity 3D character on top of other Android apps](/blog/unity-character-floating-overlay-android).
