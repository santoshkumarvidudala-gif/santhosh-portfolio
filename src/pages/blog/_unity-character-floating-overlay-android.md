---
layout: ../../layouts/BlogPost.astro
title: "Putting a Unity 3D character on top of other Android apps"
description: "How I embedded a Unity-rendered 3D character in an Android app as a floating overlay, and fixed BadTokenException, IL2CPP/ARM64 builds, and Animator transitions along the way."
pubDate: "2026-11-22"
tags: ["Android", "Unity", "Kotlin", "C#"]
draft: true
---

<!-- REVIEW BEFORE PUBLISHING (then rename the file without the leading "_" and set draft: false): check every detail matches your project, add a screenshot or short GIF
     of Iva floating over another app, then change draft: true to draft: false. -->

One of my side projects is Iva, a small 3D character that floats on top of whatever app you're using.
She waves, reacts when you tap her, and can change outfits from an in-app shop. The character is rendered
by Unity, but the app around her is a normal Android app written in Kotlin.

Getting a Unity scene to run as a floating overlay took more trial and error than I expected. This
article covers the architecture and the three problems that cost me the most time.

## The architecture

There are two halves:

- **The Android app (Kotlin)** owns everything the user sees outside the character: settings, the
  costume shop, permissions, and the floating window itself.
- **The Unity project (C#)** is exported as a library (*Unity as a Library*) and only renders the
  character and plays her animations.

The Android side tells Unity what to do ("play the wave animation", "switch to the red outfit") by
sending messages to a GameObject, and Unity calls back into Android when something happens in the scene,
such as the character being tapped.

```kotlin
// Android → Unity: ask the character to play an animation
UnityPlayer.UnitySendMessage("Iva", "PlayAnimation", "wave")
```

```csharp
// Unity side: a script on the "Iva" GameObject
public class IvaController : MonoBehaviour
{
    [SerializeField] private Animator animator;

    public void PlayAnimation(string trigger)
    {
        animator.SetTrigger(trigger);
    }
}
```

## Problem 1: BadTokenException when showing the overlay

An overlay on top of other apps has to be a window with its own type, not part of a normal activity
layout. My first attempt created the Unity view from a background `Service`, and Android immediately threw
`WindowManager$BadTokenException`: the window had no valid token, because a service has no activity window
to attach to.

The fix had two parts:

1. Request the **"Display over other apps"** permission (`SYSTEM_ALERT_WINDOW`) and send the user to the
   settings screen if it isn't granted.
2. Give the floating window the correct type, `TYPE_APPLICATION_OVERLAY`, which is the only overlay type
   allowed on Android 8.0 and later. I host the Unity player in a dedicated `FloatingAvatarActivity`
   configured for this, rather than trying to attach it from the service.

```kotlin
val params = WindowManager.LayoutParams(
    WindowManager.LayoutParams.WRAP_CONTENT,
    WindowManager.LayoutParams.WRAP_CONTENT,
    WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
    WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE,
    PixelFormat.TRANSLUCENT
)
```

`FLAG_NOT_FOCUSABLE` matters: without it, the overlay steals keyboard focus from the app underneath, and
the user can't type anywhere while the character is on screen.

## Problem 2: IL2CPP and ARM64 builds

Google Play requires 64-bit native code, and Unity's older Mono scripting backend can't produce it for
Android. The Unity export has to use:

- **Scripting Backend:** IL2CPP
- **Target Architectures:** ARM64 (I keep ARMv7 as well for older phones)

Switching to IL2CPP made builds noticeably slower and surfaced a few errors that Mono had tolerated,
mostly code that relied on reflection. Once those were fixed, the exported library worked in the Android
project and passed Play Console's 64-bit check.

## Problem 3: Animator transitions that never fired

Iva has seven animations: **idle, greeting, listening, talk, walk, wave,** and **phone**. Each one is
driven by an Animator **Trigger** parameter, so Android only needs to send the trigger name.

For a while, triggers were being set but the character stayed in idle. Two settings were responsible:

- **Has Exit Time** was ticked on the transitions out of idle, so Unity waited for the idle clip to finish
  before even looking at the trigger. Unticking it makes the transition react immediately.
- There were no transitions **back** to idle. A one-shot animation like wave needs a transition back to
  idle *with* exit time, so it plays to the end and then returns.

The rule I now follow: transitions **into** an action react to the trigger with no exit time;
transitions **out of** an action return to idle with exit time.

## What I'd tell someone starting this

- Prototype the overlay with a plain Android view first. Once the window behaves, swap in the Unity view.
- Keep Unity's job small. Let it render and animate, and keep app logic in Kotlin where it's easier to
  test.
- Build with IL2CPP and ARM64 from day one, so you don't discover reflection problems at release time.

I also built a web version of Iva in Three.js with the same look and costume shop. The comparison between
Unity on Android and Three.js in the browser is a topic for another article.
