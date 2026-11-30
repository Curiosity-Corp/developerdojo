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
        'A spare Android phone with Android 11 or later that holds no personal accounts or data.',
        'A Linux host with Android platform-tools installed (the adb program), on the same private Wi-Fi network as the phone.',
        'Developer options turned on: Settings, About phone, tap Build number seven times.',
      ],
      steps: [
        { text: 'On the phone, open Developer options, then Wireless debugging. Turn it on and choose "Pair device with pairing code". Keep the screen open: it shows an address, a port and a six-digit code.' },
        { text: 'On the host, check that adb is installed and note its version for your run record.', command: { id: 'p1-adb-version', run: 'adb version', channel: 'stable', place: 'linux-host' } },
        { text: 'Pair, using the address and the pairing port from the phone. Type the six-digit code when adb asks for it. The code is never part of the command line.', command: { id: 'p1-adb-pair', run: 'adb pair 192.0.2.10:37123', channel: 'stable', place: 'linux-host' } },
        { text: 'Connect to the connection port shown on the main Wireless debugging screen. It is a different port from the pairing port.', command: { id: 'p1-adb-connect', run: 'adb connect 192.0.2.10:41235', channel: 'stable', place: 'linux-host' } },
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
      safety: 'Use paired Wireless debugging only. Never run "adb tcpip 5555": that older mode opens the phone to anyone on the network who can reach the port.',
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
      safety: 'Look, act once, verify. A tap based on an old look can land on a dialog that appeared in between, such as "Buy" instead of "Get".',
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
      safety: 'An action an app publishes is a contract; a screen position is not. Prefer the action, and treat newer app-function interfaces as preview until they ship in a stable release.',
    },
    {
      id: 'ios-from-linux',
      title: 'See an iPhone from Linux',
      minutes: 20,
      goal: 'Your Linux host lists a dedicated test iPhone over USB, reads its iOS version and, on the preview path, takes a screenshot.',
      before: [
        'A spare iPhone with no personal data, a USB cable and a Linux host.',
        'Open-source tools: libimobiledevice (packages for most Linux systems) and pymobiledevice3 (a Python tool). Neither is made by Apple.',
        'When the phone asks "Trust this computer?", you answer on the phone yourself.',
      ],
      steps: [
        { text: 'Install the stable tools. On Debian or Ubuntu:', command: { id: 'p5-apt', run: 'sudo apt install libimobiledevice-utils usbmuxd pipx', channel: 'stable', place: 'linux-host' } },
        { text: 'Install pymobiledevice3 for your user.', command: { id: 'p5-pipx', run: 'pipx install pymobiledevice3', channel: 'stable', place: 'linux-host' } },
        { text: 'Plug in the iPhone, unlock it and accept the trust prompt. Then check the pairing.', command: { id: 'p5-pair', run: 'idevicepair validate', channel: 'stable', place: 'linux-host' } },
        { text: 'Preview path: screenshots and other developer services need Developer Mode on the phone. This command makes the Developer Mode switch appear in Settings, Privacy & Security; you turn it on there and the phone restarts.', command: { id: 'p5-reveal', run: 'pymobiledevice3 amfi reveal-developer-mode', channel: 'preview', place: 'linux-host' } },
        { text: 'Preview path: on recent iOS versions, developer services run through a tunnel. Start it in a second terminal and leave it running.', command: { id: 'p5-tunnel', run: 'sudo pymobiledevice3 remote tunneld', channel: 'preview', place: 'linux-host' } },
        { text: 'Preview path: take a screenshot through the tunnel.', command: { id: 'p5-shot', run: 'pymobiledevice3 developer dvt screenshot --tunnel "" iphone.png', channel: 'preview', place: 'linux-host' } },
      ],
      expected: 'Pairing validates. The iOS version prints. On the preview path, iphone.png holds the current screen.',
      check: {
        text: 'The first command prints one device line. The second prints the iOS version, such as 26.1. The third (preview path only) says the file is PNG image data.',
        commands: [
          { id: 'p5-check-list', run: 'idevice_id -l | wc -l', channel: 'stable', place: 'linux-host' },
          { id: 'p5-check-version', run: 'ideviceinfo -k ProductVersion', channel: 'stable', place: 'linux-host' },
          { id: 'p5-check-shot', run: 'file iphone.png', channel: 'preview', place: 'linux-host' },
        ],
      },
      safety: 'Reading is stable from Linux; driving an iPhone screen is not. Full control tools such as WebDriverAgent need an Apple developer signing step on a Mac. Never jailbreak or sideload to get around it.',
    },
    {
      id: 'run-record',
      title: 'Write the run record',
      minutes: 10,
      goal: 'You turn "it worked on my phone" into a record someone else can check: what ran, where, with which versions, and what came back.',
      before: ['At least one of katas 1 to 5 done.'],
      steps: [
        { text: 'Note the tool versions.', command: { id: 'p6-versions', run: 'adb version | head -1; pymobiledevice3 version', channel: 'stable', place: 'linux-host' } },
        { text: 'Write a file run-record.md. For each command you ran, add three lines: "command:", "result:" (one line, with no serial, address or account in it) and "status:" (verified, failed or skipped). At the top, write the date, a neutral description of the host and the phone (for example "Android test phone, Android 17"), and the tool versions.' },
        { text: 'Ask your agent to compare the record with the expected results on this page and to list every command whose result does not match. Read its list against the record yourself.' },
      ],
      expected: 'One file that lists every command you ran, with its result and status, and no private value in it.',
      check: {
        text: 'Both numbers are the same: every command has a result. Then search the record for anything that looks like an address or a serial and remove it.',
        commands: [
          { id: 'p6-check-commands', run: 'grep -c \'^command:\' run-record.md; grep -c \'^result:\' run-record.md', channel: 'stable', place: 'linux-host' },
          { id: 'p6-check-private', run: 'grep -nE \'([0-9]{1,3}\\.){3}[0-9]{1,3}|@\' run-record.md', channel: 'stable', place: 'linux-host' },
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
      safety: 'Name every session. A named session is one you can find, check and stop; a forgotten one keeps running.',
    },
    {
      id: 'ssh-keys',
      title: 'Reach your host from the phone, keys only',
      minutes: 20,
      goal: 'Your phone signs in to the host with its own key, passwords are refused, and the host is not open to the whole internet.',
      before: [
        'A terminal app with SSH on the phone. On Android, Termux works; on an iPhone, use an SSH client app.',
        'A private network path from the phone to the host, such as a WireGuard VPN, or the same home network. Do not open port 22 to the internet.',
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
        'A coding CLI installed on the host with the vendor\'s documented installer. The commands below use Claude Code; other CLIs have the same shape.',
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
      title: 'Steer a host session from the phone app',
      minutes: 15,
      goal: 'You continue a coding session that runs on your host from the vendor\'s phone app, without a terminal on the phone.',
      before: [
        'Kata 3 done.',
        'A vendor account and plan that include remote control of the CLI. This feature is in preview: names, plans and limits change.',
        'The vendor\'s app on the phone, signed in to the same account.',
      ],
      steps: [
        { text: 'On the host, inside the "agent" tmux session, start a remote-control session in the practice repository.', command: { id: 'c4-rc', run: 'claude remote-control', channel: 'preview', place: 'linux-host' } },
        { text: 'Open the vendor app on the phone and choose the session it lists. Send: "List the files you would change for improvement 1. Change nothing yet."' },
        { text: 'Watch the same answer appear in the host terminal. The work runs on the host; the phone only steers it.' },
        { text: 'End remote control from the host when you are done, and detach from tmux.' },
      ],
      expected: 'The session shows on the phone. Your message reaches the host, and the answer appears in both places.',
      check: {
        text: 'On the host, the working tree is still clean, because you asked for no change.',
        commands: [{ id: 'c4-check-clean', run: 'git -C ~/projects/demo status --short', channel: 'stable', place: 'linux-host' }],
      },
      safety: 'Remote control is in preview. Keep the SSH and tmux path from katas 1 to 3 working: it is the path that works with any CLI and any phone.',
    },
    {
      id: 'voice-brief',
      title: 'Brief by voice, judge by outcome',
      minutes: 20,
      goal: 'You hand over a small task in one spoken brief and judge the result by a check you choose, not by reading every line the agent wrote.',
      before: ['Kata 3 done.', 'A small, real task in the practice repository, such as "add a test for the date parser".'],
      steps: [
        { text: 'Write the brief in four lines before you speak: the goal, the limits (files it may touch), done-when (the test passes), and the check you will run yourself.' },
        { text: 'Dictate it into the agent session. Add: "When done, reply with one line: what changed, and the command that proves it."' },
        { text: 'Put the phone away. Come back when you choose, not when the agent pings you.' },
        { text: 'Run your own check. Do not run the one the agent suggests until you have read it.', command: { id: 'c5-test', run: 'cd ~/projects/demo && npm test', channel: 'stable', place: 'linux-host' } },
      ],
      expected: 'One reply line from the agent, one small change in git, and your own check passing.',
      check: {
        text: 'The log shows the agent\'s change. The diff stat touches only the files your brief allowed.',
        commands: [
          { id: 'c5-check-log', run: 'git -C ~/projects/demo log --oneline -3', channel: 'stable', place: 'linux-host' },
          { id: 'c5-check-diff', run: 'git -C ~/projects/demo diff --stat HEAD~1', channel: 'stable', place: 'linux-host' },
        ],
      },
      safety: 'Choose the check before the work starts. A check written after you see the result tends to agree with it.',
    },
    {
      id: 'stop-drill',
      title: 'Practise the stop',
      minutes: 10,
      goal: 'From the phone, you can stop a running agent, end its session and remove the phone\'s access, and you can prove each one worked.',
      before: ['Katas 1 to 3 done, with the "agent" session running.'],
      steps: [
        { text: 'Interrupt the agent without attaching to its session.', command: { id: 'c6-interrupt', run: 'tmux send-keys -t agent C-c', channel: 'stable', place: 'linux-host' } },
        { text: 'End the session.', command: { id: 'c6-kill', run: 'tmux kill-session -t agent', channel: 'stable', place: 'linux-host' } },
        { text: 'Practise losing the phone: on the host, remove the phone\'s key. Keep another way in (a second key, or the host\'s own keyboard) before you do this.', command: { id: 'c6-revoke', run: 'sed -i \'/ phone-key$/d\' ~/.ssh/authorized_keys', channel: 'stable', place: 'linux-host' } },
      ],
      expected: 'No "agent" session is left, and the phone can no longer sign in.',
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
