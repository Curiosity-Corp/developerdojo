/**
 * The Post-Desktop Developer: hands-on katas for the two phone field guides (issue #133).
 *
 * One record per kata. Every command carries its release channel (stable or preview) and, once a person
 * has run it on a dedicated test device, the recorded run. A command with no `verified` is shown to readers
 * as "Not verified". Fill `verified` only from a run that is written down on the tracking issue; never from
 * memory. Examples use neutral names only: `devbox.example.com`, the user `dev`, the documentation
 * address range 192.0.2.0/24 and the session names `work` and `agent`.
 */

/** Stable: shipped in a general release. Preview: beta, canary, alpha, research preview or changes often. */
export type Channel = 'stable' | 'preview';

/** Where the reader types the command. */
export type Place = 'linux-host' | 'phone-terminal' | 'linux-host-or-phone';

/** A run recorded on the tracking issue: neutral labels only, never a serial, address or account. */
export interface RecordedRun {
  /** ISO date of the run, for example 2026-12-02. */
  date: string;
  /** Neutral description, for example "Linux host, Ubuntu 26.04". */
  host: string;
  /** Neutral description, for example "Android test phone, Android 17". */
  device: string;
  /** What the run printed or showed, in one line, with private values removed. */
  result: string;
}

export interface FieldCommand {
  /** Stable id, listed on the device-run request so each result maps back to one command. */
  id: string;
  run: string;
  channel: Channel;
  place: Place;
  /** Present only once a run is recorded. Absent means the page shows "Not verified". */
  verified?: RecordedRun;
}

export interface KataStep {
  text: string;
  command?: FieldCommand;
}

export interface FieldKata {
  id: string;
  title: string;
  minutes: number;
  goal: string;
  /** What the reader needs before step 1. */
  before: string[];
  steps: KataStep[];
  expected: string;
  check: { text: string; commands: FieldCommand[] };
  /** The one safety rule this kata teaches. */
  safety: string;
}

export interface FieldGuide {
  id: 'agent-phone' | 'phone-command-center';
  title: string;
  article: `/library/${string}`;
  kataPage: `/katas/${string}`;
  /** The day the research behind the commands was taken. Versions move; recheck after it. */
  snapshot: string;
  katas: FieldKata[];
}

const SNAPSHOT = '2026-11-30';

export const AGENT_PHONE: FieldGuide = {
  id: 'agent-phone',
  title: 'Give your AI agent a phone',
  article: '/library/give-your-ai-agent-a-phone',
  kataPage: '/katas/give-your-agent-a-phone',
  snapshot: SNAPSHOT,
  katas: [
    {
      id: 'adb-wifi',
      title: 'Pair a test phone over Wi-Fi',
      minutes: 15,
      goal: 'Your Linux host reaches a dedicated Android test phone over Wireless debugging, with no cable, and you can prove which phone it is.',
      before: [
        'A spare Android phone that holds no personal accounts or data. Wireless debugging needs Android 11 or later; this guide was written against Android 17.',
        'A Linux host (macOS and Windows work the same way) with current Android Platform-Tools, the package that contains the adb program, from the official download for your system. Distribution packages can lag behind. Android Studio is not needed. The host and the phone sit on the same private Wi-Fi network.',
        'Developer options turned on: Settings, About phone, tap Build number seven times.',
      ],
      steps: [
        { text: 'On the phone, open Developer options, then Wireless debugging. Turn it on, allow it for this trusted Wi-Fi network, and choose "Pair device with pairing code". Keep the screen open: it shows an address, a port and a six-digit code.' },
        { text: 'On the host, check that adb is installed and note its version for your run record.', command: { id: 'p1-adb-version', run: 'adb version', channel: 'stable', place: 'linux-host' } },
        { text: 'Check which adb program actually runs. An older copy earlier on your PATH is a common cause of pairing trouble.', command: { id: 'p1-adb-which', run: 'command -v adb', channel: 'stable', place: 'linux-host' } },
        { text: 'Pair, using the address and the pairing port from the phone. Type the six-digit code when adb asks for it. The code is never part of the command line.', command: { id: 'p1-adb-pair', run: 'adb pair 192.0.2.10:37123', channel: 'stable', place: 'linux-host' } },
        { text: 'Current Platform-Tools find a paired phone on the network by themselves and reconnect it (Google calls the 2026 work on this "ADB Wi-Fi 2.0"). List what the host discovered.', command: { id: 'p1-adb-mdns', run: 'adb mdns services', channel: 'stable', place: 'linux-host' } },
        { text: 'If the phone did not connect by itself, connect to the connection port shown on the main Wireless debugging screen. It is a different port from the pairing port.', command: { id: 'p1-adb-connect', run: 'adb connect 192.0.2.10:41235', channel: 'stable', place: 'linux-host' } },
        { text: 'Name the phone once and use that name in every later command. An agent that guesses which device to drive will one day drive the wrong one.', command: { id: 'p1-export-phone', run: 'export PHONE=192.0.2.10:41235', channel: 'stable', place: 'linux-host' } },
      ],
      expected: 'The phone is listed once with the state "device". It is not "unauthorized" or "offline".',
      check: {
        text: 'Run the three checks. The first lists the phone as "device". The second prints the Android version. The third prints 1, which means Wireless debugging is on.',
        commands: [
          { id: 'p1-check-devices', run: 'adb devices -l', channel: 'stable', place: 'linux-host' },
          { id: 'p1-check-version', run: 'adb -s "$PHONE" shell getprop ro.build.version.release', channel: 'stable', place: 'linux-host' },
          { id: 'p1-check-wifi', run: 'adb -s "$PHONE" shell settings get global adb_wifi_enabled', channel: 'stable', place: 'linux-host' },
        ],
      },
      safety: 'Use paired Wireless debugging on a trusted private network only. Never expose adb to the internet and never run "adb tcpip 5555": that older mode opens the phone to anyone who can reach the port. If it fails, check mDNS, Wi-Fi client isolation, VPN and firewall rules and both ports before anything else.',
    },
    {
      id: 'read-the-screen',
      title: 'Read the screen as text',
      minutes: 10,
      goal: 'You turn the phone screen into a short list of labels an agent can read, and keep a picture only for the cases that need one.',
      before: ['Kata 1 done, with PHONE set.', 'The test phone unlocked, showing its Home screen.'],
      steps: [
        { text: 'Ask the phone for its current screen as a tree of elements, saved on the phone.', command: { id: 'p2-dump', run: 'adb -s "$PHONE" shell uiautomator dump /sdcard/view.xml', channel: 'stable', place: 'linux-host' } },
        { text: 'Copy the file to the host.', command: { id: 'p2-pull', run: 'adb -s "$PHONE" pull /sdcard/view.xml view.xml', channel: 'stable', place: 'linux-host' } },
        { text: 'List the visible labels. This short text is what an agent should read before every action: a few hundred words instead of an image.', command: { id: 'p2-labels', run: 'grep -o \'text="[^"]*"\' view.xml | sort -u | head -20', channel: 'stable', place: 'linux-host' } },
        { text: 'Take a screenshot as well, for the checks that only a picture can answer, such as an icon with no label.', command: { id: 'p2-screencap', run: 'adb -s "$PHONE" exec-out screencap -p > screen.png', channel: 'stable', place: 'linux-host' } },
      ],
      expected: 'A list of the labels you can see on the phone, such as app names on the Home screen, and a PNG file of the same screen.',
      check: {
        text: 'The first command prints a number above 0. The second says the file is PNG image data and shows the screen size.',
        commands: [
          { id: 'p2-check-count', run: 'grep -o \'text="[^"]*"\' view.xml | grep -vc \'text=""\'', channel: 'stable', place: 'linux-host' },
          { id: 'p2-check-png', run: 'file screen.png', channel: 'stable', place: 'linux-host' },
        ],
      },
      safety: 'A screen dump holds whatever is on the screen. Keep these files out of git, chats and issues; delete them after the kata.',
    },
    {
      id: 'observe-act-verify',
      title: 'Act once, then prove it',
      minutes: 10,
      goal: 'You open an app by a named action, check that the phone really changed, and hand the phone back on its Home screen.',
      before: ['Kata 1 done, with PHONE set.', 'The test phone unlocked.'],
      steps: [
        { text: 'Look first: note which app is in front before you act.', command: { id: 'p3-look-before', run: 'adb -s "$PHONE" shell dumpsys window | grep -E \'mCurrentFocus|mFocusedApp\'', channel: 'stable', place: 'linux-host' } },
        { text: 'Act once: open Settings with its system action, not with a tap at a screen position.', command: { id: 'p3-open-settings', run: 'adb -s "$PHONE" shell am start -a android.settings.SETTINGS', channel: 'stable', place: 'linux-host' } },
        { text: 'Look again. The app in front must now be Settings. If nothing changed, stop and look; never repeat the action blind.', command: { id: 'p3-look-after', run: 'adb -s "$PHONE" shell dumpsys window | grep -E \'mCurrentFocus|mFocusedApp\'', channel: 'stable', place: 'linux-host' } },
        { text: 'Hand the phone back: go to the Home screen.', command: { id: 'p3-home', run: 'adb -s "$PHONE" shell input keyevent KEYCODE_HOME', channel: 'stable', place: 'linux-host' } },
      ],
      expected: 'The "after" look names the Settings app. After the last step the phone shows its Home screen.',
      check: {
        text: 'Run the look once more. It names the launcher (the Home screen app), not Settings. The exact wording differs between Android versions and phone makers.',
        commands: [{ id: 'p3-check-home', run: 'adb -s "$PHONE" shell dumpsys window | grep -E \'mCurrentFocus|mFocusedApp\'', channel: 'stable', place: 'linux-host' }],
      },
      safety: 'Look, act once, verify. Never mistake a successful tap for a successful task: a tap based on an old look can land on a dialog that appeared in between, such as "Buy" instead of "Get".',
    },
    {
      id: 'intents',
      title: 'Ask apps for actions, not pixels',
      minutes: 10,
      goal: 'You ask the phone which app answers an action, then trigger that action directly. This is sturdier than driving the screen.',
      before: ['Kata 1 done, with PHONE set.', 'A web browser and a clock app on the test phone.'],
      steps: [
        { text: 'Ask which app would open a web link. Nothing opens yet.', command: { id: 'p4-resolve', run: 'adb -s "$PHONE" shell cmd package resolve-activity --brief -a android.intent.action.VIEW -d https://example.com', channel: 'stable', place: 'linux-host' } },
        { text: 'Open the link through that action.', command: { id: 'p4-view', run: 'adb -s "$PHONE" shell am start -a android.intent.action.VIEW -d https://example.com', channel: 'stable', place: 'linux-host' } },
        { text: 'Set a test alarm through the public alarm action. Clock apps differ: some show their own screen even when asked to skip it.', command: { id: 'p4-alarm', run: 'adb -s "$PHONE" shell am start -a android.intent.action.SET_ALARM --ei android.intent.extra.alarm.HOUR 7 --ei android.intent.extra.alarm.MINUTES 30 --es android.intent.extra.alarm.MESSAGE kata --ez android.intent.extra.alarm.SKIP_UI true', channel: 'stable', place: 'linux-host' } },
        { text: 'Go back to the Home screen, and delete the test alarm on the phone.', command: { id: 'p4-home', run: 'adb -s "$PHONE" shell input keyevent KEYCODE_HOME', channel: 'stable', place: 'linux-host' } },
      ],
      expected: 'The first command names one app (a package and an activity). The browser opens example.com. The clock app shows an alarm at 07:30 named "kata".',
      check: {
        text: 'Run the first command again. It still names the same app. Open the clock app and see the alarm, then delete it.',
        commands: [{ id: 'p4-check-resolve', run: 'adb -s "$PHONE" shell cmd package resolve-activity --brief -a android.intent.action.VIEW -d https://example.com', channel: 'stable', place: 'linux-host' }],
      },
      safety: 'An action an app publishes is a contract; a screen position is not. Prefer the action. Android AppFunctions is experimental and Apple\'s Siri AI app actions are a developer preview: treat them as preview until they ship in a stable release.',
    },
    {
      id: 'ios-from-linux',
      title: 'Control an iPhone from Linux',
      minutes: 20,
      goal: 'Your Linux host sees a dedicated test iPhone over USB, reads its iOS version and, on iOS 27 or later, runs a native control service an agent can use, with no Mac and no signing step.',
      before: [
        'A spare, unlocked iPhone with no personal data, Developer Mode turned on, and a USB data cable. Native mode needs iOS 27 or later.',
        'A Linux host (macOS works too). Open-source tools: usbmuxd and libimobiledevice, and the mobilerun-ios command-line tool. None of them is made by Apple.',
        'When the phone asks "Trust This Computer?", you answer on the phone yourself.',
      ],
      steps: [
        { text: 'Install the USB connection service and the libimobiledevice tools. On Debian or Ubuntu (other distributions have equivalents):', command: { id: 'p5-apt-usbmuxd', run: 'sudo apt install usbmuxd libimobiledevice-utils', channel: 'stable', place: 'linux-host' } },
        { text: 'Install mobilerun-ios. With Homebrew on Linux or macOS, use the command below. Without Homebrew, download the release binary and its SHA256SUMS file from the project\'s official release page, and check the checksum and the architecture before you install it.', command: { id: 'p5-brew-mobilerun-ios', run: 'brew install droidrun/tap/mobilerun-ios', channel: 'preview', place: 'linux-host' } },
        { text: 'Note its version for your run record.', command: { id: 'p5-mobilerun-ios-version', run: 'mobilerun-ios --version', channel: 'preview', place: 'linux-host' } },
        { text: 'Plug in the iPhone, unlock it and accept the trust prompt on the phone. Then check the pairing.', command: { id: 'p5-pair', run: 'idevicepair validate', channel: 'stable', place: 'linux-host' } },
        { text: 'List the iPhones the tool can see.', command: { id: 'p5-mobilerun-ios-list', run: 'mobilerun-ios list', channel: 'preview', place: 'linux-host' } },
        { text: 'Name the test iPhone once, with the UDID from the list, and use that name in every later command.', command: { id: 'p5-export-udid', run: "UDID='replace-with-test-iphone-udid'", channel: 'stable', place: 'linux-host' } },
        { text: 'Set up native mode. It mounts the developer disk image and walks you through steps on the phone; native is the default on iOS 27 or later for a phone with no saved mode. It may set Auto-Lock to Never: note your setting so you can restore it.', command: { id: 'p5-mobilerun-ios-setup', run: 'mobilerun-ios setup "$UDID"', channel: 'preview', place: 'linux-host' } },
        { text: 'Check the setup.', command: { id: 'p5-mobilerun-ios-verify', run: 'mobilerun-ios verify "$UDID"', channel: 'preview', place: 'linux-host' } },
        { text: 'Start the local control service and leave it running in this terminal. Run it as your normal user, not as root.', command: { id: 'p5-mobilerun-ios-local', run: 'mobilerun-ios --local "$UDID"', channel: 'preview', place: 'linux-host' } },
      ],
      expected: 'Pairing validates, mobilerun-ios verify passes and, from a second terminal, the local service answers with a pong.',
      check: {
        text: 'In a second terminal, the first command prints the iOS version, such as 27.2.1: compare it with Settings, General, About on the phone. The second prints a pong result.',
        commands: [
          { id: 'p5-check-version', run: 'ideviceinfo -k ProductVersion', channel: 'stable', place: 'linux-host' },
          { id: 'p5-check-ping', run: 'curl http://127.0.0.1:8080/ping', channel: 'preview', place: 'linux-host' },
        ],
      },
      safety: 'The control service listens on the host\'s loopback address and has no password: never bind it to a network address. Use a test iPhone only and restore Auto-Lock afterwards. Native control is not app building: compiling and signing an iOS app still needs a Mac or a hosted Mac runner. Never jailbreak or sideload to get around a limit.',
    },
    {
      id: 'connect-agent',
      title: 'Give your agent the phone',
      minutes: 20,
      goal: 'An agent on your host operates the test phone through a mobile bridge, starting with a harmless read-only task, and you check its answer against the phone yourself.',
      before: [
        'Kata 1 done, with PHONE set and adb seeing exactly one authorized test phone. For an iPhone, kata 5 done with its control service running.',
        'Python 3.11 to 3.13 and the uv tool on the host, and a model provider you are authorized to use.',
        'Two paths. Path A is Mobilerun\'s own command-line agent. Path B, Mobile Harness, lets the coding agent you already use drive the phone through a Python control library. Pick one.',
      ],
      steps: [
        { text: 'Path A: install the Mobilerun command-line tool and read its options.', command: { id: 'agent-mobilerun-install', run: 'uv tool install mobilerun', channel: 'preview', place: 'linux-host' } },
        { text: 'Path A: check the install.', command: { id: 'agent-mobilerun-help', run: 'mobilerun --help', channel: 'preview', place: 'linux-host' } },
        { text: 'Path A, Android, optional: install the Portal app on the phone for richer screen reading and text input, then check it answers. Approve only the permissions it needs. adb alone is enough to start.', command: { id: 'agent-mobilerun-setup', run: 'mobilerun setup', channel: 'preview', place: 'linux-host' } },
        { text: 'Path A, Android, optional: check the Portal connection.', command: { id: 'agent-mobilerun-ping', run: 'mobilerun ping', channel: 'preview', place: 'linux-host' } },
        { text: 'Path A: choose the model provider you are authorized to use. Credentials go into the tool\'s own prompt, never onto a command line.', command: { id: 'agent-mobilerun-configure', run: 'mobilerun configure', channel: 'preview', place: 'linux-host' } },
        { text: 'Path A: give it a harmless observation task.', command: { id: 'agent-mobilerun-run-android', run: 'mobilerun run "Open Settings and report Android version"', channel: 'preview', place: 'linux-host' } },
        { text: 'Path A, iPhone: the same tool talks to the local service from kata 5.', command: { id: 'agent-mobilerun-run-ios', run: 'mobilerun run "Take a screenshot" --ios --device http://127.0.0.1:8080', channel: 'preview', place: 'linux-host' } },
        { text: 'Path B: Mobile Harness is a set of instructions for your coding agent plus a Python dependency, not a separate model. Clone the whole repository so its Android and iOS guides stay with it, and read the skill yourself before you let an agent run it.', command: { id: 'agent-harness-clone', run: 'git clone https://github.com/droidrun/mobile-harness.git', channel: 'preview', place: 'linux-host' } },
        { text: 'Path B: record the exact commit you installed in your run record.', command: { id: 'agent-harness-commit', run: 'git -C mobile-harness rev-parse HEAD', channel: 'stable', place: 'linux-host' } },
        { text: 'Path B: give it its own Python environment with the control library.', command: { id: 'agent-harness-venv', run: 'python3.12 -m venv mobile-harness/.venv && mobile-harness/.venv/bin/python -m pip install "mobilerun-core[local]"', channel: 'preview', place: 'linux-host' } },
        { text: 'Path B: register it with your coding CLI as its install guide describes, or tell the agent the local path and ask it to read AGENTS.md and SKILL.md. For CLIs that support skills, the documented installer is below; it does not create the Python environment.', command: { id: 'agent-harness-skills-add', run: 'npx skills add droidrun/mobile-harness', channel: 'preview', place: 'linux-host' } },
        { text: 'Path B: brief your agent: "Read the Mobile Harness AGENTS.md and the Android or iOS guide. Use only my named test device. Start with read-only inspection: show me the selected device and capture a screenshot. Report the OS version and where you saved the evidence. Ask before installing anything or changing settings."' },
      ],
      expected: 'The agent names the test phone, reports its OS version and saves a screenshot. On path B, the import check prints OK.',
      check: {
        text: 'Compare the agent\'s answer with the phone itself: the first command prints the Android version (for an iPhone, use ideviceinfo from kata 5). On path B, the second prints OK.',
        commands: [
          { id: 'agent-check-android', run: 'adb -s "$PHONE" shell getprop ro.build.version.release', channel: 'stable', place: 'linux-host' },
          { id: 'agent-check-harness', run: 'mobile-harness/.venv/bin/python -c "from mobilerun_core import Mobilerun; print(\'OK\')"', channel: 'preview', place: 'linux-host' },
        ],
      },
      safety: 'The agent\'s report is a claim, not evidence. Check it against the phone yourself, and tell the agent to ask before it installs anything, changes a setting or sends data.',
    },
    {
      id: 'build-deploy-verify',
      title: 'Build, install, verify, repair',
      minutes: 25,
      goal: 'Your agent builds your app at a known revision, installs it on the named test phone, reproduces a small bug, fixes it and proves the fix on the device. You review the diff.',
      before: [
        'Katas 1 and 6 done.',
        'An Android app of your own with a Gradle build, in a practice repository, with one small known bug and only test accounts and synthetic data.',
        'For an iPhone, use an approved signed build from a Mac or a hosted Mac runner and a supported install route. Native control is not a build tool.',
      ],
      steps: [
        { text: 'Note the revision you are about to build.', command: { id: 'build-revision', run: 'git rev-parse --short HEAD', channel: 'stable', place: 'linux-host' } },
        { text: 'Build a debug app with your existing Gradle workflow.', command: { id: 'build-assemble', run: './gradlew assembleDebug', channel: 'stable', place: 'linux-host' } },
        { text: 'Install it on the named phone. The path below is the usual one for a single-module app; use yours.', command: { id: 'build-install', run: 'adb -s "$PHONE" install -r app/build/outputs/apk/debug/app-debug.apk', channel: 'stable', place: 'linux-host' } },
        { text: 'Give the agent a task contract: "Goal: reproduce and fix the bug in the add-item flow on the test phone. Scope: this app and synthetic data only, no real accounts. Actions: inspect, enter one test item, verify it appears. Evidence: before.png, after.png, expected against actual, logs. Stop on an unexpected permission prompt, the wrong device or an error. Do not install, delete, publish or send data without my approval."' },
        { text: 'Let the agent reproduce the bug and save before.png, make the smallest code change, rebuild, ask you to approve the reinstall, retest and save after.png.' },
      ],
      expected: 'A command log, the phone\'s OS version, a before and after screenshot pair, a passing check or a clear failure, and a small diff you have read.',
      check: {
        text: 'The first shows only the files the fix needed. The second says both files are PNG image data. Then open both pictures and compare them yourself.',
        commands: [
          { id: 'build-check-diff', run: 'git diff --stat', channel: 'stable', place: 'linux-host' },
          { id: 'build-check-evidence', run: 'file before.png after.png', channel: 'stable', place: 'linux-host' },
        ],
      },
      safety: 'A person reviews the diff before anything is merged. The agent proposes a fix; you accept it.',
    },
    {
      id: 'run-record',
      title: 'Write the run record',
      minutes: 10,
      goal: 'You turn "it worked on my phone" into a record someone else can check: what ran, where, with which versions, and what came back. Then you hand the phone back clean.',
      before: ['At least one of katas 1 to 7 done.'],
      steps: [
        { text: 'Note the tool versions.', command: { id: 'p6-versions-bridge', run: 'adb version | head -1; mobilerun-ios --version', channel: 'preview', place: 'linux-host' } },
        { text: 'Write a file run-record.md. At the top, write the date, a neutral description of the host and the phone (for example "Android test phone, Android 17"), the agent and bridge versions and the device alias you used. For each command you ran, add three lines: "command:", "result:" (one line, with no serial, address or account in it) and "status:" (verified, failed or skipped).' },
        { text: 'Ask your agent to compare the record with the expected results on this page and to list every command whose result does not match. Read its list against the record yourself.' },
        { text: 'Hand the phone back: disconnect it, turn Wireless debugging off (or forget the paired host), stop the iPhone control service and the Portal, restore Auto-Lock, revoke pairings you no longer need, and delete or scrub screenshots that show anything sensitive.', command: { id: 'p6-disconnect', run: 'adb disconnect', channel: 'stable', place: 'linux-host' } },
      ],
      expected: 'One file that lists every command you ran, with its result and status, and no private value in it. The phone is no longer reachable from the host.',
      check: {
        text: 'Both numbers in the first are the same: every command has a result. The second finds nothing; if it finds an address or an e-mail, remove it. The third no longer lists the phone.',
        commands: [
          { id: 'p6-check-commands', run: 'grep -c \'^command:\' run-record.md; grep -c \'^result:\' run-record.md', channel: 'stable', place: 'linux-host' },
          { id: 'p6-check-private', run: 'grep -nE \'([0-9]{1,3}\\.){3}[0-9]{1,3}|@\' run-record.md', channel: 'stable', place: 'linux-host' },
          { id: 'p6-check-disconnected', run: 'adb devices -l', channel: 'stable', place: 'linux-host' },
        ],
      },
      safety: 'Record outcomes, not identifiers. "3 apps installed" belongs in a record; which three, a serial number or an address does not.',
    },
  ],
};

export const PHONE_COMMAND_CENTER: FieldGuide = {
  id: 'phone-command-center',
  title: 'Your phone is your AI command center',
  article: '/library/your-phone-is-your-ai-command-center',
  kataPage: '/katas/phone-command-center',
  snapshot: SNAPSHOT,
  katas: [
    {
      id: 'tmux-session',
      title: 'Keep a session alive without you',
      minutes: 10,
      goal: 'Work keeps running on your host when your phone sleeps, loses signal or closes the app, and you can pick it up again.',
      before: ['A Linux host you are allowed to use, with tmux installed (a terminal multiplexer: it keeps terminal sessions running).'],
      steps: [
        { text: 'Check the tmux version for your run record.', command: { id: 'c1-tmux-version', run: 'tmux -V', channel: 'stable', place: 'linux-host' } },
        { text: 'Start a session named "work", or join it if it already exists.', command: { id: 'c1-tmux-new', run: 'tmux new-session -A -s work', channel: 'stable', place: 'linux-host' } },
        { text: 'Inside it, start something that prints over time.', command: { id: 'c1-clock', run: 'while true; do date; sleep 5; done', channel: 'stable', place: 'linux-host' } },
        { text: 'Detach: press Ctrl+B, then D. The session keeps running without you.' },
        { text: 'Come back to it.', command: { id: 'c1-attach', run: 'tmux attach -t work', channel: 'stable', place: 'linux-host' } },
      ],
      expected: 'After you reattach, the clock lines kept coming while you were away, with no gap.',
      check: {
        text: 'Detach again and list the sessions. "work" is listed. Stop the clock with Ctrl+C when you are done.',
        commands: [{ id: 'c1-check-ls', run: 'tmux ls', channel: 'stable', place: 'linux-host' }],
      },
      safety: 'Name every session. A named session is one you can find, check and stop; a forgotten one keeps running. A tmux session does not survive a host restart: after one, use your coding CLI\'s resume feature (for example codex resume --last or claude --continue). Persistence is not the same as unattended work.',
    },
    {
      id: 'ssh-keys',
      title: 'Reach your host from the phone, keys only',
      minutes: 20,
      goal: 'Your phone signs in to the host with its own key, passwords are refused, and the host is not open to the whole internet.',
      before: [
        'A terminal app with SSH on the phone. On Android, Termux works; on an iPhone, use an SSH client app.',
        'A private network path from the phone to the host that your administrator approves: a VPN such as WireGuard, an SSH bastion, or the same home network. Do not open port 22 to the internet.',
      ],
      steps: [
        { text: 'On Android in Termux, install the tools.', command: { id: 'c2-pkg', run: 'pkg install openssh tmux mosh', channel: 'stable', place: 'phone-terminal' } },
        { text: 'Make a key that belongs to this phone only. Give it a passphrase when asked.', command: { id: 'c2-keygen', run: 'ssh-keygen -t ed25519 -C phone-key -f ~/.ssh/id_ed25519', channel: 'stable', place: 'phone-terminal' } },
        { text: 'Copy the public half to the host. This is the last time you type the host password.', command: { id: 'c2-copy', run: 'ssh-copy-id -i ~/.ssh/id_ed25519.pub dev@devbox.example.com', channel: 'stable', place: 'phone-terminal' } },
        { text: 'On the host, read the settings the SSH server is really using.', command: { id: 'c2-sshd-t', run: 'sudo sshd -T | grep -Ei \'^(passwordauthentication|pubkeyauthentication|permitrootlogin) \'', channel: 'stable', place: 'linux-host' } },
        { text: 'If password sign-in is still on, turn it off in the server configuration, following your system\'s guide, and restart the SSH service. Keep your current session open until the check passes.' },
      ],
      expected: 'The phone connects with its key. The server reports passwordauthentication no, pubkeyauthentication yes and permitrootlogin no.',
      check: {
        text: 'From the phone, the first command prints "connected" without asking for a host password. On the host, the second shows the three settings above.',
        commands: [
          { id: 'c2-check-login', run: 'ssh -o PasswordAuthentication=no dev@devbox.example.com \'echo connected\'', channel: 'stable', place: 'phone-terminal' },
          { id: 'c2-check-sshd', run: 'sudo sshd -T | grep -Ei \'^(passwordauthentication|pubkeyauthentication|permitrootlogin) \'', channel: 'stable', place: 'linux-host' },
        ],
      },
      safety: 'One key per device, so a lost phone costs you one line in a file, not every password you have.',
    },
    {
      id: 'agent-in-tmux',
      title: 'Run a coding agent you can leave',
      minutes: 20,
      goal: 'A coding CLI runs on your host inside tmux. You start it, brief it and check on it from the phone, and it keeps working when you put the phone away.',
      before: [
        'Katas 1 and 2 done.',
        'A coding CLI installed on the host with the vendor\'s documented installer. The commands below use Claude Code; Codex, OpenCode and Antigravity (codex, opencode, agy) run inside tmux the same way.',
        'A practice repository, here ~/projects/demo, with nothing private in it.',
      ],
      steps: [
        { text: 'From the phone, connect. mosh keeps the connection through network changes; plain ssh also works.', command: { id: 'c3-mosh', run: 'mosh dev@devbox.example.com -- tmux new-session -A -s agent -c ~/projects/demo', channel: 'stable', place: 'phone-terminal' } },
        { text: 'Check the CLI and note its version.', command: { id: 'c3-version', run: 'claude --version', channel: 'stable', place: 'linux-host' } },
        { text: 'Start the agent in plan mode, so it proposes before it changes anything.', command: { id: 'c3-plan', run: 'claude --permission-mode plan', channel: 'stable', place: 'linux-host' } },
        { text: 'Dictate the brief with your phone keyboard\'s voice input: "Read the README. Propose three small improvements. Change nothing yet." Read the plan it returns.' },
        { text: 'Detach with Ctrl+B, then D, and close the app. Reconnect later with the same mosh command.' },
        { text: 'For a one-shot question with no session at all, use the CLI\'s non-interactive mode.', command: { id: 'c3-print', run: 'claude -p "Summarise README.md in five bullet points. Change nothing."', channel: 'stable', place: 'linux-host' } },
      ],
      expected: 'The agent\'s plan is waiting in the "agent" session when you reconnect. The one-shot command prints five bullet points.',
      check: {
        text: 'The first lists the "agent" session. The second prints nothing, because plan mode changed no file.',
        commands: [
          { id: 'c3-check-ls', run: 'tmux ls', channel: 'stable', place: 'linux-host' },
          { id: 'c3-check-clean', run: 'git -C ~/projects/demo status --short', channel: 'stable', place: 'linux-host' },
        ],
      },
      safety: 'The agent runs with your host permissions. Start in plan mode, in a practice repository, and widen permissions only for a task you can check.',
    },
    {
      id: 'remote-control',
      title: 'Steer a Claude Code session from the phone app',
      minutes: 15,
      goal: 'You continue a coding session that runs on your host from the vendor\'s phone app, without a terminal on the phone, and the repository and tools never leave the host.',
      before: [
        'Kata 3 done.',
        'An account and plan that include Remote Control, and an organization policy that allows it. If policy turns it off, use the SSH and tmux path; never work around the policy.',
        'The Claude app on the phone (or a phone browser), signed in to the same account.',
      ],
      steps: [
        { text: 'On the host, inside the "agent" tmux session and the practice repository, start Claude Code in server mode and keep it running.', command: { id: 'c4-rc', run: 'claude remote-control', channel: 'preview', place: 'linux-host' } },
        { text: 'Or start an interactive session with remote control on. In a session that is already running, type /remote-control instead.', command: { id: 'c4-rc-interactive', run: 'claude --remote-control', channel: 'preview', place: 'linux-host' } },
        { text: 'Confirm workspace trust and the one-time remote-control opt-in. Open the printed link or QR code from the phone app, under the same account.' },
        { text: 'Send from the phone: "List the files you would change for improvement 1. Change nothing yet." Answer any tool approval from the phone, and watch the same answer appear in the host terminal.' },
        { text: 'Before you walk away, close the app, reopen it and check that you reach the same session. A live session does not survive a host restart, a stopped service or a closed terminal.' },
        { text: 'End remote control from the host when you are done, and detach from tmux.' },
      ],
      expected: 'The session shows on the phone. Your message reaches the host, and the answer appears in both places.',
      check: {
        text: 'On the host, the working tree is still clean, because you asked for no change.',
        commands: [{ id: 'c4-check-clean', run: 'git -C ~/projects/demo status --short', channel: 'stable', place: 'linux-host' }],
      },
      safety: 'Remote control is a convenience, not your only way in. Keep the SSH and tmux path from katas 1 to 3 working: it works with any CLI and any phone, independent of vendor rollouts.',
    },
    {
      id: 'other-harnesses',
      title: 'Use your own harness\'s remote path',
      minutes: 25,
      goal: 'You find the native remote path of the CLI you already use (Codex, OpenCode or Antigravity), pair your phone or browser with it, and know the command that ends it.',
      before: [
        'Kata 3 done, with the CLI you use installed on the host.',
        'These remote features are new. Codex marks its remote control experimental, and all of them depend on your account and your organization\'s policy. Do not turn on an experimental feature or a tunnel your organization does not allow.',
      ],
      steps: [
        { text: 'Record the installed versions. Skip the CLIs you do not use.', command: { id: 'h-versions', run: 'codex --version; claude --version; opencode --version; agy --version', channel: 'stable', place: 'linux-host' } },
        { text: 'Check that the remote commands exist in your versions. If one is missing, read the vendor\'s release notes, upgrade through your approved channel and check again.', command: { id: 'h-help', run: 'codex remote-control --help; claude remote-control --help; opencode pair --help; agy remote-control --help', channel: 'preview', place: 'linux-host' } },
        { text: 'Codex: in the practice repository, start the managed remote service. To keep it in the foreground instead, the documented alternative is codex remote-control --no-daemon.', command: { id: 'h-codex-start', run: 'codex remote-control start', channel: 'preview', place: 'linux-host' } },
        { text: 'Codex: create a short-lived pairing code and enter it in the vendor\'s mobile app where your account supports it. Never paste a pairing code or pairing token into a chat or a log.', command: { id: 'h-codex-pair', run: 'codex remote-control pair', channel: 'preview', place: 'linux-host' } },
        { text: 'OpenCode: check its local service. It listens on localhost, by default on port 49374 on Linux, macOS and WSL, and is protected by a password.', command: { id: 'h-opencode-status', run: 'opencode service status', channel: 'preview', place: 'linux-host' } },
        { text: 'OpenCode: create a short-lived pairing link.', command: { id: 'h-opencode-pair', run: 'opencode pair', channel: 'preview', place: 'linux-host' } },
        { text: 'OpenCode: from a remote client you are allowed to use, forward the port over SSH (use the port the service reported), then open the pairing link there. Its own tunnel, opencode pair --remote, exposes the service through the vendor: use it only if that is explicitly allowed.', command: { id: 'h-opencode-forward', run: 'ssh -N -L 49374:127.0.0.1:49374 dev@devbox.example.com', channel: 'stable', place: 'linux-host-or-phone' } },
        { text: 'Antigravity: start an interactive session with remote control, then open the printed link, or choose the connected instance on the vendor\'s website from a signed-in browser. In a running session, /remote-control turns it on and /remote-control off turns it off; the tunnel ends when the CLI exits.', command: { id: 'h-agy-rc', run: 'agy --remote-control', channel: 'preview', place: 'linux-host' } },
        { text: 'Antigravity, always-on: run it as a headless service instead. This registers a service on the host. agy --remote-agent is different: it runs in a vendor-managed environment, without your host\'s files.', command: { id: 'h-agy-daemon', run: 'agy remote-control start --name "dojo-lab"', channel: 'preview', place: 'linux-host' } },
        { text: 'Antigravity: check the service.', command: { id: 'h-agy-status', run: 'agy remote-control status', channel: 'preview', place: 'linux-host' } },
        { text: 'Advanced, Codex terminal client over SSH: on the host, start the app server on loopback only. This connects another Codex terminal to the host; it is not phone-app pairing.', command: { id: 'h-codex-appserver', run: 'codex app-server --listen ws://127.0.0.1:8765', channel: 'preview', place: 'linux-host' } },
        { text: 'Advanced: on an authorized client machine, forward the port over SSH.', command: { id: 'h-codex-forward', run: 'ssh -N -L 8765:127.0.0.1:8765 dev@devbox.example.com', channel: 'stable', place: 'linux-host-or-phone' } },
        { text: 'Advanced: in a second terminal on that client, connect.', command: { id: 'h-codex-remote', run: 'codex --remote ws://127.0.0.1:8765', channel: 'preview', place: 'linux-host-or-phone' } },
      ],
      expected: 'Your harness shows as connected in its phone or web client, a message you send reaches the host session, and you know the command that ends it.',
      check: {
        text: 'On the host, the first lists listening ports: every agent port you started (such as 49374 or 8765) shows 127.0.0.1, never 0.0.0.0 or *. The second prints nothing, because you asked for no change.',
        commands: [
          { id: 'h-check-listen', run: 'ss -ltn', channel: 'stable', place: 'linux-host' },
          { id: 'h-check-clean', run: 'git -C ~/projects/demo status --short', channel: 'stable', place: 'linux-host' },
        ],
      },
      safety: 'Never bind an agent server to a public address and never post a pairing code. Native app for convenience, SSH and tmux for compatibility: choose the smallest interface you are authorized to use.',
    },
    {
      id: 'voice-brief',
      title: 'Leave your desk, keep your agency',
      minutes: 25,
      goal: 'You hand over a small, real task from the phone in one brief, walk away, come back to the same session, and judge the result by a check you chose, not by reading every line the agent wrote.',
      before: [
        'Kata 3 or 4 done.',
        'In the practice repository, one small failing test, such as a test for the date parser. Production credentials and deployments stay outside it.',
      ],
      steps: [
        { text: 'Make a disposable branch from a clean checkout, so the agent\'s work stays separate.', command: { id: 'c5-branch', run: 'git -C ~/projects/demo switch -c kata-fix', channel: 'stable', place: 'linux-host' } },
        { text: 'Write the brief in four lines before you speak: the goal, the limits (files it may touch), done-when (the test passes), and the check you will run yourself.' },
        { text: 'Dictate it into the agent session, from the terminal or the vendor app, and add the work order: "First reproduce the failure and explain the suspected cause. Make the smallest change that resolves it. Run the targeted tests, then the full suite if feasible. Save a short test report. Show git diff --stat and the actual diff. Do not push, merge, deploy or touch production. Stop on doubt. When done, reply with one line: what changed, and the command that proves it."' },
        { text: 'Read the plan and answer approval requests. Then put the phone away. Come back when you choose, not when the agent pings you. Reconnect and confirm it is the same session on the same branch.', command: { id: 'c5-check-branch', run: 'git -C ~/projects/demo branch --show-current', channel: 'stable', place: 'linux-host' } },
        { text: 'Run your own check. Do not run the one the agent suggests until you have read it.', command: { id: 'c5-test', run: 'cd ~/projects/demo && npm test', channel: 'stable', place: 'linux-host' } },
        { text: 'Write down the host and harness versions, how long the task took, any interruptions and any approval you missed. It is evidence for your setup, not a productivity score.' },
      ],
      expected: 'One reply line from the agent, a small change on the kata-fix branch, its test report, and your own check passing.',
      check: {
        text: 'The diff stat touches only the files your brief allowed. Approve only the intended change, then shut down or revoke remote access.',
        commands: [{ id: 'c5-check-diffstat', run: 'git -C ~/projects/demo diff --stat', channel: 'stable', place: 'linux-host' }],
      },
      safety: 'Choose the check before the work starts. A check written after you see the result tends to agree with it. The agent saves you attention; the outcome is still yours.',
    },
    {
      id: 'stop-drill',
      title: 'Practise the stop',
      minutes: 10,
      goal: 'From the phone, you can stop a running agent, end its session, turn off remote control and remove the phone\'s access, and you can prove each one worked.',
      before: ['Katas 1 to 3 done, with the "agent" session running.'],
      steps: [
        { text: 'Interrupt the agent without attaching to its session.', command: { id: 'c6-interrupt', run: 'tmux send-keys -t agent C-c', channel: 'stable', place: 'linux-host' } },
        { text: 'End the session.', command: { id: 'c6-kill', run: 'tmux kill-session -t agent', channel: 'stable', place: 'linux-host' } },
        { text: 'If you started a vendor remote service in kata 5, stop it after reviewing any running work. Codex:', command: { id: 'c6-codex-stop', run: 'codex remote-control stop', channel: 'preview', place: 'linux-host' } },
        { text: 'Antigravity:', command: { id: 'c6-agy-stop', run: 'agy remote-control stop', channel: 'preview', place: 'linux-host' } },
        { text: 'Practise losing the phone: on the host, remove the phone\'s key. Keep another way in (a second key, or the host\'s own keyboard) before you do this.', command: { id: 'c6-revoke', run: 'sed -i \'/ phone-key$/d\' ~/.ssh/authorized_keys', channel: 'stable', place: 'linux-host' } },
      ],
      expected: 'No "agent" session is left, no remote service is running, and the phone can no longer sign in.',
      check: {
        text: 'On the host, the first prints "stopped". From the phone, the second ends with "Permission denied". Add the key back with ssh-copy-id when you are done.',
        commands: [
          { id: 'c6-check-session', run: 'tmux has-session -t agent 2>/dev/null && echo running || echo stopped', channel: 'stable', place: 'linux-host' },
          { id: 'c6-check-revoked', run: 'ssh -o BatchMode=yes dev@devbox.example.com true', channel: 'stable', place: 'phone-terminal' },
        ],
      },
      safety: 'Practise the stop before you need it. The day you need it is the wrong day to learn it.',
    },
  ],
};

export const FIELD_GUIDES: readonly FieldGuide[] = [AGENT_PHONE, PHONE_COMMAND_CENTER];

/** Every command of a guide, in page order: step commands, then check commands. */
export function commandsOf(guide: FieldGuide): FieldCommand[] {
  return guide.katas.flatMap((kata) => [
    ...kata.steps.flatMap((step) => (step.command ? [step.command] : [])),
    ...kata.check.commands,
  ]);
}

/** The label a reader sees next to a command. */
export function statusLabel(command: FieldCommand): string {
  if (!command.verified) return 'Not verified';
  return `Verified ${command.verified.date} on ${command.verified.device}`;
}

export const CHANNEL_LABELS: Record<Channel, string> = { stable: 'Stable', preview: 'Preview' };

export const PLACE_LABELS: Record<Place, string> = {
  'linux-host': 'On the Linux host',
  'phone-terminal': 'In the phone terminal',
  'linux-host-or-phone': 'On the host or the phone',
};
