---
title: "Give your AI agent a phone"
description: "Turn a spare phone into a tool your agent can operate and verify: Android over Wi-Fi, an iPhone seen from Linux, mobile harnesses, app actions and real-device proof."
section: "The post-desktop developer"
order: 1
level: advanced
duration: "1 hour, plus 75 minutes of katas"
updated: 2026-11-30
outcomes:
  - "Explain why going deeper into the technology once is what lets you work at the level of outcomes afterwards"
  - "Connect an agent to a dedicated Android test phone over paired Wi-Fi, and see an iPhone from Linux"
  - "Choose between screen driving, app actions and test harnesses, and tell stable tools from preview ones"
  - "Brief an agent to act on a phone with look, act, verify, and check its run record yourself"
---

This is the first field guide of **the post-desktop developer** series. The second is
[Your phone is your AI command center](/library/your-phone-is-your-ai-command-center).

> **How to read the commands.** Every command here and in the katas is marked **not verified** until a person
> has run it on a dedicated test device and written the result down. **Stable** means the tool ships it in a
> general release. **Preview** means beta, canary, alpha or research preview. Research snapshot: 30 November 2026.

## Why this matters

You want to say "check that the new sign-up works on a real phone" and get back a short, true answer. You do
not want to plug in cables, open settings screens and tap through menus yourself.

That is the thesis of this series: **you have to get deeper into tech to have better abstraction away from
tech.** The abstraction you want is a sentence and an outcome. You only get it if someone, once, did the deep
work underneath: chose the transport, named the device, made every action verifiable and wrote it all down.
After that, every request can stay at the level of the goal.

This page supports the Master Developer modules on the platform and on agent orchestration. It assumes you have
directed an agent before, for example in [Lead a builder and reviewer](/katas/delegate-and-review).

## Key ideas

### Three planes

| Plane | What it is | Who uses it |
| --- | --- | --- |
| Control | Where you give direction: your voice, your phone, an issue | You |
| Execution | A computer that runs the agent and its tools | The agent |
| Device | The phone the agent operates and checks | The agent, then you |

Keep the three apart. The phone you talk to is not the phone under test. A **dedicated test device** holds no
personal accounts, so a mistake costs a reset, not your data.

### The ways an agent can reach a phone

- **Android Debug Bridge (adb).** The standard developer tool for Android. Since Android 11 it works over
  Wi-Fi through **Wireless debugging**, which pairs with a code and encrypts the link. Stable.
- **An iPhone from Linux.** Open-source tools (libimobiledevice and pymobiledevice3) can list a paired iPhone,
  read its version and, with Developer Mode on, use developer services such as screenshots. Reading is stable.
  The developer services depend on each iOS release, so treat them as preview. Driving the iPhone screen needs
  a signed helper built on a Mac.
- **Mobile harnesses.** Test frameworks such as Appium and Maestro drive real apps on real phones and are
  stable. Newer agent bridges, such as mobile servers for the Model Context Protocol (MCP), let a model read and
  drive a screen directly. Most of them are young; treat them as preview and pin the version you tested.
- **App actions.** Android apps publish **intents**: named actions such as "open this link" or "set an alarm".
  Newer interfaces that let an app offer functions to agents exist, but they are early. Check whether yours has
  reached a stable release before you build on it.

### Look, act, verify

A phone screen changes under you: a dialog appears, the network is slow, a person picks the phone up. So an
agent on a phone follows one discipline:

1. **Look.** Read the screen as text: the labels of the visible elements. That is a few hundred words, cheaper
   and more exact than a picture.
2. **Act once.** Prefer a named action (an intent) over a tap at a position. Tap by exact label, never by part
   of a label: "Get" must not match "Get Started".
3. **Verify.** Look again and check that the expected change happened. If nothing changed, stop. Never repeat
   blind.
4. **Hand back.** End on the Home screen, so the next person or agent starts from a known place.

### Proof is a run record

"It works on my phone" is not evidence. A run record is: the date, a neutral description of the host and the
device, the tool versions, each command, its result and its status. It records outcomes, not identifiers.

## Step by step

The [phone katas](/katas/give-your-agent-a-phone) walk through each step with commands, the expected result and
a check you run. In short:

1. **Choose a test phone** and wipe it. Turn on Developer options.
2. **Pair it over Wi-Fi** with Wireless debugging, from a Linux host on the same private network.
3. **Name it once.** Put the device address in one variable and pass it to every command (`adb -s`). An agent
   that picks "the first device" will one day drive the wrong one.
4. **Read the screen as text,** and keep screenshots for checks that need a picture.
5. **Act through app actions first,** and through taps by exact label only when no action exists.
6. **Add an iPhone** if you ship to iOS: pair it over USB and read it from Linux.
7. **Write the run record** and keep it next to the code it proves.

This is how the first check looks. It lists every phone the host can see, with its state.

*Not verified · stable · on the Linux host*

```bash
adb devices -l
```

## Worked example with TrailMug

TrailMug's member app lets customers order a mug and return a cup. Maya, the product owner, ships a change to the
return flow. Before, she checked releases on her own phone at her desk. Now she says one sentence into her phone:
"Verify the return flow on the Android test phone and tell me if it passed."

What makes that sentence enough is work done once, weeks earlier:

- An Android test phone sits on a charger, paired over Wireless debugging with a small Linux host.
- The host holds the agent, adb and a brief that names the test phone and its rules.
- The return flow has an intent that opens the return screen directly, so the agent does not hunt through menus.
- Every step is look, act, verify, and the agent writes a run record.

The agent opens the return screen through the intent, reads the labels, taps "Return cup" by exact label, then
looks again. It sees "Return started" and the cup count go down by one. It goes back to the Home screen. Maya
gets one line back: "Return flow passed on the Android test phone, Android 17; run record attached." She reads
the record, not the whole session.

The deep work was the transport, the naming, the intent and the record. The abstraction is the sentence.

## Working with AI agents on this

**What do I decide here?** Which flows must be proven on a real device before release. Which phone is the test
phone, and that it holds nothing personal. What counts as a pass.

**What do I delegate to agents, and with what exact brief?** The run itself. On the agent ladder this starts at
**delegate**: one agent, one written brief. A brief you can adapt:

```markdown
Goal: prove that the cup-return flow works on the Android test phone.
Device: only the phone in $PHONE. Never use another device. Never run adb tcpip.
Method: read the screen as text before every action. Act once. Look again and check the
change. If nothing changed, stop and tell me what you saw. End on the Home screen.
Pass: the screen shows "Return started" and the cup count drops by one.
Output: one line (passed or failed, device, OS version) and a run record with each command,
its result and its status. No serials, addresses or account names in the record.
```

**How do I verify what comes back?** Read the run record against the pass rule. Check that every command has a
result. Spot-check one step yourself. Search the record for anything that looks like an address or a serial.

**Which other disciplines are involved?** Security, for the network the phone sits on and the data on it.
Operations, for keeping the test phone charged, updated and paired. Design, for flows that are hard to verify,
which are often hard to use too.

When several agents share test phones, the work moves up to **orchestrate**, and then **govern**: written rules
for which agent may use which device, as files in git that the agents read. See the
[agent orchestration track](/library/tracks/agent-orchestration).

Disclose AI use in the merge request that ships the change: say what the agent ran and what you checked.

## Common mistakes

- **Using your own phone.** Use a dedicated test device. A personal phone holds accounts, messages and photos.
- **Legacy network adb.** `adb tcpip` opens an unencrypted port. Use paired Wireless debugging.
- **"Take the first device."** Name the device in every command.
- **Tap, sleep, tap.** Fixed sleeps break on the first slow screen. Look, act once, verify.
- **Substring matches.** "Install" also matches "Uninstall". Match exact labels.
- **Treating preview as stable.** Pin the version you tested. Re-run the kata after an upgrade.
- **Identifiers in records.** Write "3 apps installed", not which three, and never a serial or an address.
- **Working around the platform.** No rooting, jailbreaking or sideloading to make automation easier. It trades
  a short-term shortcut for a device you can no longer trust.

## Practice

Do the six [phone katas](/katas/give-your-agent-a-phone). Then direct an agent to prove one real flow of an app
you work on, with the brief above adapted to your app.

**Deliverable, in your git repository:** the brief, the agent's run record and your review notes, with one line
on what you checked yourself.

## Checklist

- [ ] I use a dedicated test phone that holds nothing personal
- [ ] The phone is paired over Wireless debugging, not legacy network adb
- [ ] Every command names the device
- [ ] My brief says look, act once, verify, and end on the Home screen
- [ ] I prefer app actions to taps, and taps by exact label to taps by position
- [ ] I can tell which of my tools are stable and which are preview
- [ ] I have a run record with a result for every command and no identifiers in it
