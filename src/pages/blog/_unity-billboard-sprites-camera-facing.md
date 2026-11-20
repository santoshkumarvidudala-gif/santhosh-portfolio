---
layout: ../../layouts/BlogPost.astro
title: "Billboard characters in Unity: 2D art that always faces the camera"
description: "How I used camera-facing billboards in my Unity game BullPush to put flat 2D characters into a 3D scene, with a simple C# BillboardController and state-based sprite switching."
pubDate: "2026-11-24"
tags: ["Unity", "C#", "Game Development"]
draft: true
---

<!-- REVIEW BEFORE PUBLISHING (then rename the file without the leading "_" and set draft: false): add a screenshot of BullPush showing the billboard characters,
     adjust the code if your BillboardController differs, then change draft: true to draft: false. -->

Not every 3D game needs fully modelled 3D characters. In **BullPush**, a small Unity game I'm working on,
the characters — a bull, a monkey, a crocodile, and a boy — started life as 2D illustrations. Instead of
modelling and rigging each one, I placed them in the 3D world as **billboards**: flat images that always
turn to face the camera.

It's the same trick classic games like *Doom* used for enemies, and it's still useful today for a
distinct art style, for background characters, or simply to ship faster.

## Preparing the art

The characters came from a single illustration, so the first job was separating them:

1. Cut each character out into its own **transparent PNG**, with some padding around the edges.
2. Use the same pixel scale for every character so they sit at consistent sizes in the scene.
3. Import each PNG as a **Sprite (2D and UI)** texture, and set the pivot to *Bottom Center* so the
   character stands on the ground instead of floating halfway through it.

I also exported versions as simple **GLB** models — a single textured plane — which made them easy to
preview in other tools and to bring into scenes as regular 3D objects.

## The BillboardController

The core of the effect is one short script. Every frame, after the camera has moved, the character
rotates to face it:

```csharp
using UnityEngine;

public class BillboardController : MonoBehaviour
{
    [Tooltip("Keep the character upright: only rotate around the Y axis.")]
    [SerializeField] private bool lockVertical = true;

    private Camera cam;

    void Start()
    {
        cam = Camera.main;
    }

    void LateUpdate()
    {
        Vector3 toCamera = cam.transform.position - transform.position;
        if (lockVertical) toCamera.y = 0f;
        if (toCamera.sqrMagnitude < 0.0001f) return;

        // Face away from the camera's direction so the sprite's front is visible
        transform.rotation = Quaternion.LookRotation(-toCamera);
    }
}
```

Two details matter:

- **`LateUpdate`, not `Update`.** The camera usually moves in `Update`. Rotating in `LateUpdate`
  guarantees the billboard uses the camera's final position for the frame, which avoids a visible
  one-frame wobble.
- **Locking the vertical axis.** If a character tilts back when the camera looks down at it, it looks
  like a cardboard cut-out falling over. Rotating only around the Y axis keeps characters standing
  upright, which suits a game viewed from above at an angle.

Whether you need `-toCamera` or `toCamera` depends on which way your sprite or plane faces by default. If
your character appears mirrored or invisible, flip the sign.

## Switching sprites by state

A static picture gets dull quickly, so each character has a few images for different states — idle,
pushing, celebrating — and the controller swaps between them:

```csharp
public enum CharacterState { Idle, Push, Celebrate }

[SerializeField] private SpriteRenderer spriteRenderer;
[SerializeField] private Sprite idleSprite, pushSprite, celebrateSprite;

public void SetState(CharacterState state)
{
    spriteRenderer.sprite = state switch
    {
        CharacterState.Push => pushSprite,
        CharacterState.Celebrate => celebrateSprite,
        _ => idleSprite,
    };
}
```

Game logic calls `SetState` when something happens, and the billboard keeps facing the camera regardless.
For smoother motion, the same idea extends to short sprite sequences played by an Animator.

## Making billboards look grounded

Flat characters can look pasted on. A few small touches help a lot:

- a soft **blob shadow** (a dark, blurred circle on the ground) under each character
- a slight **bob or squash** when the character moves, done in code by scaling the transform
- consistent **lighting**: an unlit sprite material avoids dark, flat-looking faces when the light is
  behind the character

## When to use billboards

Billboards are a great fit when you have strong 2D art, a fixed or limited camera angle, or many
background characters. They're a poor fit when the player can walk all the way around a character up
close, because the flatness becomes obvious.

For BullPush, they let me focus on gameplay instead of spending weeks on 3D models, and the hand-drawn
look became part of the game's personality.
