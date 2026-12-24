---
title: "Give your AI agent a phone"
description: "Turn a spare phone into a tool your agent can operate and verify: Android over Wi-Fi, native iPhone control from Linux, mobile harnesses, app actions and real-device proof."
section: "The post-desktop developer"
order: 1
level: advanced
duration: "1 hour, plus 2 hours of katas"
updated: 2026-11-30
outcomes:
  - "Explain why going deeper into the technology once is what lets you work at the level of outcomes afterwards"
  - "Connect an agent to a dedicated Android test phone over paired Wi-Fi, and control an iPhone from Linux with no Mac"
  - "Choose between device commands, screen reading, app actions and cloud devices, and tell stable tools from preview ones"
  - "Brief an agent with a task contract, have it build, install, verify and repair on a real device, and check its evidence yourself"
---

This is the first field guide of **the post-desktop developer** series. The second is
[Your phone is your AI command center](/library/your-phone-is-your-ai-command-center).

> **How to read the commands.** Every command here and in the katas is marked **not verified** until a person
> has run it on a dedicated test device and written the result down. **Stable** means the tool ships it in a
> general release. **Preview** means beta, canary, alpha, experimental or research preview. Research snapshot:
> 30 November 2026. The commands come from the tools' own documentation; versions move, so recheck them when you
> do the katas.

## Why this matters

You want to say "check that the new sign-up works on a real phone" and get back a short, true answer. You do
not want to plug in cables, open settings screens and tap through menus yourself.

That is the thesis of this series: **you have to get deeper into tech to have better abstraction away from
tech.** The abstraction you want is a sentence and an outcome. You only get it if someone, once, did the deep
work underneath: chose the transport, named the device, made every action verifiable and wrote it all down.
After that, every request can stay at the level of the goal.

Software has removed one layer of manual work after another: shell scripts took over keystrokes, APIs took over
screens, and agents take over sequences of steps. A phone is the next layer. The next abstraction is not a
prettier interface. It is an authorized agent that can observe, act on and verify the state of a real device,
while you direct the outcome. The question is not whether a model can tap a screen; it is whether it can reach a
bounded outcome reliably and prove it.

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

### The chain from intent to evidence

Every phone task an agent does runs through the same four links:

| Link | What it is | Examples |
| --- | --- | --- |
| Intent | Your goal and its limits | "Verify the return flow on the test phone" |
| Agent harness | The coding agent you already use | Codex, Claude Code, OpenCode, Antigravity |
| Device bridge | How the harness reaches the phone | adb, native iOS control, a cloud device |
| App | The state you change and the evidence you get back | Screens, logs, structured results |

One harness can drive several device bridges. Learn the bridges once and every harness can use them.

### What changed in 2026

| Layer | Baseline on 30 November 2026 | Why it matters |
| --- | --- | --- |
| Android | Android 17, with a QPR3 beta; Platform-Tools 37.0.3 | ADB Wi-Fi 2.0 finds and reconnects paired phones more reliably |
| iPhone | iOS 27.2.1 stable; iOS 27.3 and Xcode 27.3 in beta | Mobilerun controls iOS 27 and later natively, with no WebDriverAgent signing |
| App actions | Android AppFunctions experimental; Apple's Siri AI in developer preview | Apps expose named actions instead of pixel positions |

Google reported in September 2026 that ADB Wi-Fi 2.0 raised automatic connection success by 32% and connection
speed by 66% for 90% of connections. Those are relative improvements measured by Google, not success rates you
should expect, and not our own measurements.

### The ways an agent can reach a phone

| Method | Where it works | What to use it for | Channel |
| --- | --- | --- | --- |
| Device commands (adb, native iOS) | An authorized development or test device | Installing your own builds, screenshots, logs, navigation | Stable on Android; preview on iOS |
| Accessibility tree | Any app with accessible labels | Reading the screen and finding controls when no API exists | Stable |
| App actions | Apps that publish a structured action | Stable operations with clear inputs, results and authorization | Intents stable; newer interfaces preview |
| Cloud devices | A provider's hosted Android phones and iPhones | Testing from any command-line host, with approved services and harmless data | Depends on the provider |

- **Android Debug Bridge (adb).** The standard developer tool for Android, in the Platform-Tools package. Since
  Android 11 it works over Wi-Fi through **Wireless debugging**, which pairs with a code and encrypts the link.
  Download Platform-Tools from the official page for your system: distribution packages can lag behind, and you
  do not need Android Studio. Stable.
- **An iPhone from Linux.** On iOS 27 and later, the open-source **mobilerun-ios** tool controls an iPhone over
  USB from Linux or macOS through the phone's own developer services, with no WebDriverAgent to build or sign.
  Older iOS versions still use WebDriverAgent, which Mobilerun can also sign from Linux with an App Store
  Connect account. Native mode has gaps, such as generic deep links and the on-device proxy. Reading the
  version with libimobiledevice is stable; the control path is young, so treat it as preview. Controlling an
  iPhone is not building for it: compiling and signing an iOS app still needs a Mac or a hosted Mac runner.
- **Mobile harnesses.** Two kinds. **Mobilerun** is a standalone command-line agent: you give it a task in plain
  words and it drives the phone. **Mobile Harness** is a set of instructions plus a Python control library that
  lets the coding agent you already use drive the phone. Test frameworks such as Appium and Maestro remain the
  stable choice for scripted tests. The agent bridges are young; treat them as preview and record the version
  or commit you tested.
- **App actions.** Android apps publish **intents**: named actions such as "open this link" or "set an alarm".
  Android **AppFunctions** (an experimental platform API and Jetpack library) lets an app describe functions
  that eligible on-device agents can find and call; Gemini reaches them through a preview programme. On iPhone,
  **App Intents** and the Siri AI developer preview (iOS 27.3) let apps offer custom actions. Neither lets any
  agent call any function: each has its own permission rules and requirements, and both are preview.

### Design your app for agents

A good tool is smaller and more reliable than a sequence of taps. If you build the app, give agents named
actions:

```text
action: get_delivery_status
input:  { order_id: string }
output: { status: enum, updated_at: timestamp }
policy: signed-in customer; read-only; result logged

action: change_delivery_address
input:  { order_id: string, address: string }
policy: check ownership; show a preview; ask for explicit confirmation
```

This is an illustration of the contract, not any platform's code. The test of a good action: it is named after
what the user wants, it uses stable ids and returns a structured result, it is safe to retry, and it asks for
confirmation before a change that matters. Screen driving and named actions can live side by side.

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

Prefer deterministic commands and named actions where they exist; read the screen when the app offers nothing
better. Never mistake a successful tap for a successful task.

### Proof is a run record

"It works on my phone" is not evidence. A run record is: the date, a neutral description of the host and the
device, the tool versions, each command, its result and its status. It records outcomes, not identifiers.

## Step by step

The [phone katas](/katas/give-your-agent-a-phone) walk through each step with commands, the expected result and
a check you run. In short:

1. **Choose a test phone** and wipe it. Turn on Developer options. Use an isolated test account.
2. **Pair it over Wi-Fi** with Wireless debugging, from a host on the same private network, with current
   Platform-Tools.
3. **Name it once.** Put the device address in one variable and pass it to every command (`adb -s`). An agent
   that picks "the first device" will one day drive the wrong one.
4. **Read the screen as text,** and keep screenshots for checks that need a picture.
5. **Act through app actions first,** and through taps by exact label only when no action exists.
6. **Add an iPhone** if you ship to iOS: pair it over USB and control it natively from Linux on iOS 27 or later.
7. **Connect your agent** through Mobilerun or Mobile Harness, starting with a read-only task.
8. **Close the loop:** build, install on the named phone, reproduce, fix, retest, and review the diff.
9. **Write the run record,** keep it next to the code it proves, and hand the phone back clean.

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
**delegate**: one agent, one written brief. Write it as a task contract: goal, scope, actions, evidence and when
to stop. A brief you can adapt:

```markdown
Goal: prove that the cup-return flow works on the Android test phone.
Scope: the test build and synthetic data only. No real accounts.
Device: only the phone in $PHONE. Never use another device. Never run adb tcpip.
Method: read the screen as text before every action. Act once. Look again and check the
change. If nothing changed, stop and tell me what you saw. End on the Home screen.
Pass: the screen shows "Return started" and the cup count drops by one.
Evidence: before.png, after.png, expected against actual, and the logs.
Stop: an unexpected permission prompt, the wrong device, or an error.
Do not install, delete, publish or send data without my approval.
Output: one line (passed or failed, device, OS version) and a run record with each command,
its result and its status. No serials, addresses or account names in the record.
```

Before the first run, record the preflight: host system, agent version, device OS version, bridge version and the
neutral alias of the device. Start every new setup with a read-only task, such as "open Settings and report the OS
version with a screenshot", and compare the answer with the phone yourself.

When that works, close the loop. The agent builds a known revision (on Android, your usual Gradle build), installs
it on the named phone, reproduces the bug, makes a small change, rebuilds and retests, and brings back the
evidence. You review the diff before it merges. For iOS the build comes from an approved signed build on a Mac or
a hosted Mac runner; native control does not build apps.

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
- **Legacy network adb.** `adb tcpip` opens an unencrypted port. Use paired Wireless debugging, and never
  expose adb, or a local control service such as the iPhone one, beyond your private network.
- **An old adb on the PATH.** Distribution packages lag. Check which adb runs before you debug pairing.
- **"Take the first device."** Name the device in every command.
- **Tap, sleep, tap.** Fixed sleeps break on the first slow screen. Look, act once, verify.
- **Substring matches.** "Install" also matches "Uninstall". Match exact labels.
- **Treating preview as stable.** Pin the version you tested. Re-run the kata after an upgrade.
- **Believing the agent's "done".** A claim is not evidence. Compare expected against observed yourself.
- **Leaving the door open.** When you finish, disconnect, turn Wireless debugging off, stop the control service,
  restore Auto-Lock and revoke pairings you no longer need.
- **Identifiers in records.** Write "3 apps installed", not which three, and never a serial or an address.
- **Working around the platform.** No rooting, jailbreaking or sideloading to make automation easier. It trades
  a short-term shortcut for a device you can no longer trust.

## Practice

Do the eight [phone katas](/katas/give-your-agent-a-phone). Then direct an agent to prove one real flow of an app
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
- [ ] My agent's first task on a new setup is read-only, and I check its answer against the phone
- [ ] My brief is a task contract: goal, scope, actions, evidence and when to stop
- [ ] I have built, installed, verified and repaired once on the device, and reviewed the diff
- [ ] I have a run record with a result for every command and no identifiers in it
- [ ] When I finish, the phone is disconnected, debugging is off and Auto-Lock is restored

## Sources and limits

Research snapshot: 30 November 2026. The commands come from the tools' own documentation and have not yet been
run on our own test devices; that is why each one carries a label. Recheck versions and policies when you do the
katas. Primary sources, by name: Google's ADB Wi-Fi 2.0 announcement (9 September 2026); the Android
Platform-Tools 37.0.3 release notes and the Android Debug Bridge guide; the Android 17 QPR3 beta notes; Apple's
developer releases for iOS 27.2.1 and the 27.3 betas; the Mobilerun iOS command-line overview (v0.7.1), device
setup guide and release binaries; the Mobilerun framework documentation; the Mobile Harness install guide; the
Android AppFunctions overview; and Apple's Siri AI developer preview notes.

This guide is educational. It is not permission to control any device outside the scope you have agreed with its
owner.
