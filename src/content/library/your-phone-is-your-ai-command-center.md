---
title: "Your phone is your AI command center"
description: "Direct coding agents from a phone with no desk: native remote control for Codex, Claude Code, OpenCode and Antigravity, SSH and tmux for any CLI, voice briefs and a stop you have practised."
section: "The post-desktop developer"
order: 2
level: advanced
duration: "1 hour, plus 2 hours of katas"
updated: 2026-11-30
outcomes:
  - "Set up a host so agent work keeps running when your phone sleeps or loses signal"
  - "Reach that host from a phone with SSH keys only, over a private network"
  - "Run, steer and stop a coding agent from the phone, by terminal or by your harness's own remote control"
  - "Brief by voice and judge the result by a check you chose before the work started"
---

This is the second field guide of **the post-desktop developer** series. The first is
[Give your AI agent a phone](/library/give-your-ai-agent-a-phone).

> **How to read the commands.** Every command here and in the katas is marked **not verified** until a person
> has run it on a dedicated test device and written the result down. **Stable** means the tool ships it in a
> general release. **Preview** means beta, canary, alpha, experimental or research preview. Research snapshot:
> 30 November 2026. The commands come from the tools' own documentation; versions move, so recheck them when you
> do the katas.

## Why this matters

Coding agents run for minutes or hours. You do not need to sit and watch them. You need to start the work, give
direction when it is needed, and judge the result. All three fit on a phone.

The thesis of this series is: **you have to get deeper into tech to have better abstraction away from tech.**
Here the deep part is a host that keeps sessions alive, keys instead of passwords, a private network and a
practised stop. The abstraction it buys is simple: you speak a brief, put the phone away and come back to an
outcome you can check.

Leave the workstation without leaving the work. Remote control makes the agent session, not the desktop, the
surface through which you direct the work.

This page supports the Master Developer module on agent orchestration. It is useful to anyone who directs
agents and is often away from a desk, and to anyone who cannot sit at one.

## Key ideas

### The phone is the control plane, not the workstation

The agent runs on a host: a computer you own or rent that stays on. The phone only sends direction and reads
results. If the phone sleeps, breaks or is lost, the work goes on, and nothing secret lived on the phone except
one key you can revoke.

### Remote desktop is not remote direction

Remote desktop copies the screen, the pointer and the keyboard to the phone, and you still do every click. A
coding agent already hides those mechanics behind a conversation, tool use and verification. Remote agent control
moves only that conversation to your phone: you send intent and approvals, the agent works on the host, and you
get back a diff and test results. The repository and the toolchain never move.

### Three places the work can run

| Approach | Where the work runs | What persists |
| --- | --- | --- |
| Native remote control | Your own host, through the vendor's app or web page | Repository, tools and session, while the host is up |
| SSH and tmux | Your own host, through a terminal on the phone | The live terminal, while the tmux server and host are up |
| Hosted agents | A vendor-managed isolated runner | The remote job, not your uncommitted files or USB devices |

**tmux** is a terminal multiplexer: it keeps terminal sessions running on the host when nobody is connected.
**SSH** is the standard encrypted way to sign in to a remote computer. **mosh** is a companion to SSH that keeps
a session through network changes, which phones have all the time.

### Each harness has its own remote path

| Harness | Native entry point | Phone side and limits |
| --- | --- | --- |
| Codex | `codex remote-control start`, `pair`, `stop` | The vendor's mobile app where supported; the feature is experimental and eligibility varies |
| Claude Code | `claude remote-control` or `claude --remote-control` | The Claude app or web; the session stays on your host; organization policy applies |
| OpenCode | `opencode pair`, or `opencode pair --remote` | A web or app pairing link; the remote option exposes the service through the vendor's tunnel |
| Antigravity | `agy --remote-control` or `agy remote-control start` | A browser handoff or an always-on service; account and policy rules apply |
| Any CLI | `ssh` and `tmux` | Any phone terminal app, independent of vendor rollouts |

All four vendor paths are new and change often, so this guide labels them preview. Before you rely on one, run
its `--help` on your host: the flags you have are the ones that count.

**Rule of thumb:** the native app for convenience, SSH and tmux for compatibility, and hosted jobs when the work
needs no local hardware and no uncommitted files. Choose the smallest interface you are authorized to use, and
keep SSH and tmux working whatever else you use: when a vendor feature changes or is down, it is your way in.

### Safety comes from the setup, not from attention

You will not watch every step from a phone. So the setup carries the safety:

| Control | Practical rule |
| --- | --- |
| Identity | Your own authorized accounts, with multi-factor sign-in where offered. One SSH key per device, password sign-in off. Pairing codes, tokens and keys stay private. |
| Network | The host is reachable only through an approved VPN such as WireGuard, an SSH bastion or a home network, or through the vendor's approved tunnel. Port 22 is not open to the internet, and no raw agent or device service listens on a public address. |
| Execution | A normal user, not root. Plan mode, a practice repository or a disposable branch, and explicit approval for anything that matters. |
| Evidence | A reviewed diff, real test output and logs, with secrets and personal device data removed. Access revoked when it is no longer needed. |

And **a practised stop:** you can interrupt the agent, end the session, turn off remote control and revoke the
phone's key, all from the phone.

The human stays responsible. Direct the goal, limit the scope, approve sensitive steps, read the evidence and stop
unsafe work. An agent saves you physical effort and attention; it does not take over responsibility for the
outcome.

### Judge by outcome

A phone screen is too small to review a long diff. That is a feature: it pushes you to decide the check before
the work starts. The agent's job ends with one line, what changed and the command that proves it. Your job is to
run your own check.

## Step by step

The [command-center katas](/katas/phone-command-center) cover each step with commands, the expected result and a
check you run. In short:

1. **Prepare the host.** Install tmux, the coding CLI you use and git. Keep it on and updated.
2. **Name your sessions** (`work`, `agent`) so you can find, check and stop them.
3. **Give the phone its own key** and turn password sign-in off on the host.
4. **Reach the host privately,** through a VPN or your home network.
5. **Run the agent inside tmux,** in plan mode first.
6. **Add your harness's remote control** if your account and organization allow it, and test reconnecting before
   you walk away.
7. **Brief by voice** with four parts: goal, limits, done-when and your check, on a disposable branch.
8. **Practise the stop** before you need it, including turning remote control off.

This is the command that starts or rejoins a named session. Run it on the host, or from the phone over SSH.

*Not verified · stable · on the Linux host*

```bash
tmux new-session -A -s work
```

## Worked example with TrailMug

Maya, TrailMug's product owner, spends Tuesday at three cafés that are testing the cup-return machines. A
customer reports that the return receipt shows the wrong café name.

At the first café she opens the terminal app on her phone and connects to the team's development host, which is
reachable only through the company VPN. She joins the `agent` session and dictates:

> "Goal: the return receipt shows the café where the cup was returned. Limits: only the receipt module and its
> tests. Done when: a new test with two cafés passes, and the existing tests pass. When done, reply with one line
> and the test command."

She detaches and puts the phone away. Two cafés later she reconnects. The reply waits in the session: "Receipt
now uses the return location; added a two-café test; run npm test." She runs the tests herself, reads the
three-line diff summary, and asks the agent to open a merge request for review.

No laptop was needed. What made it work was set up once: the host, the VPN, the phone's key, the named session
and a brief with a check in it.

## Working with AI agents on this

**What do I decide here?** Which work may run while you are away, and which needs you watching. What the agent
may touch. What check proves it is done.

**What do I delegate to agents, and with what exact brief?** The task inside the session. On the agent ladder this
is **delegate**. A brief you can adapt and dictate:

```markdown
Goal: <one sentence, the outcome a user would notice>.
Limits: only <files or folders>. No new dependencies. Do not push.
Done when: <the test or check that passes>.
Report: one line, what changed and the command that proves it.
```

For a task you hand over and walk away from, add a work order to the brief: reproduce the failure first and explain
the suspected cause; make the smallest change; run the targeted tests, then the full suite if feasible; save a
short test report; show the diff stat and the diff; do not push, merge, deploy or touch production; stop on doubt.

**How do I verify what comes back?** Run your own check, not only the one the agent suggests. Look at the list of
files changed: anything outside your limits is a finding. Read the diff before the merge request is merged.

**Which other disciplines are involved?** Security, for keys, the network path and agent permissions.
Operations, for keeping the host up, patched and backed up. Accessibility: a setup that works by voice and one
hand serves people who cannot use a desk, and everyone who is away from one.

When you run several agent sessions from the phone, you are at **orchestrate**: give each session its own name,
its own working copy and its own item in your tracker, and read the tracker, not the sessions. At **govern**,
written rules and pipeline gates do the watching for you. See the
[agent orchestration track](/library/tracks/agent-orchestration).

Disclose AI use in the merge request: say what the agent wrote and what you checked.

## Common mistakes

- **Running the agent on the phone.** Phones sleep and lose signal. Run it on a host, inside tmux.
- **Password sign-in.** Passwords can be guessed and reused. Use one key per device.
- **Port 22 open to the internet.** Use a VPN or a private network instead.
- **Only the vendor path.** When the preview feature changes or is down, you are locked out. Keep SSH and tmux
  working.
- **Pairing codes in a chat.** A pairing code or token is a key. Type it where it is asked for, nowhere else.
- **An agent server on a public address.** Keep agent servers on loopback and reach them through SSH forwarding or
  an approved tunnel.
- **Confusing persistence with unattended work.** A tmux session or a remote session does not survive a host
  restart. Use the CLI's resume feature afterwards, and check the work is really running where you expect.
- **Working around policy.** If your organization turns a remote feature off, use an approved path instead.
- **Wide permissions from the start.** Begin in plan mode. Widen per task.
- **Choosing the check afterwards.** A check written after you see the result tends to agree with it.
- **Never practising the stop.** Practise it in the kata, on a quiet day.
- **Secrets in the brief.** Never dictate a password, a token or a code. Voice input may be processed by a
  service you do not control.

## Practice

Do the seven [command-center katas](/katas/phone-command-center). Then, for one real task of yours, write the
four-part brief before you start, run the agent from your phone only, and judge it by your own check.

**Deliverable, in your git repository:** the brief, the agent's one-line reply, the output of your check, and
two sentences on what you would change in your setup.

## Checklist

- [ ] My agent runs on a host inside a named tmux session, not on the phone
- [ ] The phone has its own key, and password sign-in is off on the host
- [ ] The host is reachable only through a private network
- [ ] I start agents in plan mode and widen permissions per task
- [ ] My briefs have a goal, limits, done-when and a check I chose first
- [ ] I can interrupt, end and revoke from the phone, and I have practised it
- [ ] I know which parts of my setup are stable and which are preview
- [ ] I know my harness's native remote path and the command that turns it off
- [ ] Every agent service on my host listens on loopback only

## Add the phone as a test target

Combine this guide with [Give your AI agent a phone](/library/give-your-ai-agent-a-phone). Your phone is the
control plane: intent and review. The host runs the agent. A second phone, the test phone, is the execution
target. The same host can build a debug app, install it on the named test phone, run a harmless interaction and
send you the screenshots and a test report. For that flow, nobody needs to touch a desktop.

## Sources and limits

Research snapshot: 30 November 2026. The commands come from the tools' own documentation and have not yet been
run on our own hosts; that is why each one carries a label. Check your installed flags, your account's eligibility
and your organization's policy before you roll this out. Primary sources, by name: the Codex CLI command
reference and app-server daemon documentation; OpenAI's remote connections help; Anthropic's Claude Code Remote
Control documentation; the OpenCode web documentation; Google's Antigravity Remote Control and Remote Agents
documentation; and the tmux manual.

This guide is educational. It is not permission to reach any host or account outside the scope you are
authorized for.
