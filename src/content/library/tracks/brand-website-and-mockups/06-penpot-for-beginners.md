---
title: "Penpot for beginners: a practical guide to UI design and prototyping"
description: "Learn Penpot from an empty file: draw a login screen, reuse components, connect screens into a clickable prototype, inspect the design as a developer does and design a simple dashboard."
section: "Brand, website and mockups"
order: 6
track: "brand-website-and-mockups"
level: "foundation"
duration: "3 hours"
outcomes:
  - "Find your way around the Penpot workspace and use boards, layers, shapes, text and colours"
  - "Draw a login screen and turn its button and input field into reusable components"
  - "Connect two screens into a prototype and test it with one person"
  - "Share a design with the right permissions and use inspect mode to hand it over"
resources:
  - "penpot/interface-tour"
  - "penpot/layers"
  - "penpot/components"
  - "penpot/prototyping"
  - "penpot/testing-view-mode"
  - "penpot/dev-tools"
  - "penpot/teams"
  - "penpot/design-tokens"
prerequisites:
  - "week-5-brand-website-mockups"
updated: 2026-12-31
---

**Supports:** Developer, week 5 (Brand, website and mockups), Part 3: mockups of the next version. **Time:** about three hours.

## 1. Why this matters

A drawing of a screen is cheap to change. A finished screen is not. When you can draw a screen yourself, you can show people what you mean, test it and fix it before anyone builds it.

Penpot is a design tool that runs in your web browser. It is open source, which means anyone can read and reuse its code. You use it to draw screens, connect them into a prototype (a design you can click through) and share the result with the people who build it.

A Product Development Manager (PDM) does not need to be a professional designer. You need enough skill to draw a clear screen, to judge a design that comes back from a person or an agent, and to hand it over without guesswork. This lesson gives you that skill. The lesson [Mockups that link to epics](/library/tracks/brand-website-and-mockups/03-mockups-that-link-to-epics) explains which screens are worth drawing.

### What the PDM decides here

| You decide | You may delegate to an agent | You verify | Other disciplines involved |
|---|---|---|---|
| Who the screen is for, what they must be able to do, and the words on it | Layout ideas, a list of missing states, a first build from your design | A real person can use the prototype; the built page matches the design | Design (layout), engineering (what is possible), accessibility (contrast, labels), security (sign-in) |

## 2. Key ideas

### The three areas of Penpot

- **Dashboard:** where you find your teams, projects and files.
- **Workspace:** where you draw.
- **View mode:** where you present the design and click through the prototype.

### The workspace

Most of your time is spent in the workspace. Learn these parts first:

- **Viewport:** the large open space in the middle. You draw here.
- **Toolbar:** the tools for boards, shapes, text, images and drawing.
- **Layers and Assets panels:** a list of everything on the page, and the parts you can reuse.
- **Right sidebar:** the settings of the thing you selected. Its tabs switch between Design, Prototype and Inspect.
- **Play button:** opens View mode. It is at the top right.

![Simplified drawing of the Penpot workspace. 1: the Layers and Assets panels on the left. 2: the toolbar at the top. 3: the viewport in the middle, with a board called Login. 4: the play button at the top right. 5: the right sidebar with the tabs Design, Prototype and Inspect.](/examples/penpot-for-beginners/workspace.svg)

*A simplified drawing, not a screenshot. The real screen has more buttons, and they can move between versions.*

### Boards, which other tools call frames

A **board** is a container for one screen. If you have used another design tool, you may know it as a frame. Boards sit on the viewport, and a board can hold other boards. View mode shows only boards. If you draw something outside a board, people will not see it there.

### Layers, shapes, text and colours

- **Layer:** any object you place: a board, a shape, a text or an image. The layers list shows what is in front and what is behind.
- **Shape:** a rectangle or an ellipse. Most buttons and fields start as a rectangle.
- **Text:** words on the screen. Set the font, size, line height and alignment in the right sidebar.
- **Fill and stroke:** the fill is the colour inside a layer. The stroke is its outline.

Give layers clear names, such as `Email field`. A list of layers called "Rectangle" helps nobody.

### Components

A **component** is a part you can use many times, such as a button. The original is the **main component**. Each use is a **copy**. When you change the main component, its copies can follow. You can still change one thing in a copy, such as its text. Penpot calls that an **override**.

### Shortcuts to learn first

| Key | What it does |
|---|---|
| `B` | Board tool |
| `R` | Rectangle tool |
| `E` | Ellipse tool |
| `T` | Text tool |
| `Ctrl + K` | Create a component from the selection |
| `G` then `V` | Open View mode |

On a Mac, use `Cmd` where Penpot's guide shows the `⌘` sign.

## 3. Step by step

You will draw a login screen, make its parts reusable and connect it to a second screen. This is the result:

![Two phone screens. The Login screen has the heading Sign in, an Email field, a Password field, a green Sign in button and the text Forgot your password. An arrow labelled On click, Navigate to goes from the button to the Home screen, which says Welcome back.](/examples/penpot-for-beginners/login.svg)

You can [download the finished screens as a Penpot file](/examples/penpot-for-beginners/penpot-for-beginners.penpot). Draw your own first, then compare. To open the file, import it into a project from the Penpot dashboard.

### Step 1: Open a new file

Create an account on the [Penpot website](https://penpot.app/), or use the Penpot that your organisation runs. Create a project from the dashboard, then a new file. Name the file `Login practice`.

### Step 2: Draw the board

Press `B`. Choose a phone size from the presets, or drag to draw a board. Then type the exact size in the right sidebar: width 390, height 844. Double-click the board's name and call it `Login`.

### Step 3: Add the words

Press `T`, click inside the board and type the heading `Sign in`. Set the size to 28. Add two labels, `Email` and `Password`, at size 16. Use real words from the start. They show you quickly if the space is too small.

### Step 4: Add the fields and the button

1. Press `R` and draw a rectangle under the `Email` label. Make it 342 wide and 48 high.
2. Give it a white fill and a grey stroke, `#6B7280`. Set the corner radius to 8.
3. Duplicate it and place the second one under `Password`.
4. Draw a third rectangle for the button. Give it a dark green fill, `#1F5C4A`.
5. Add the text `Sign in` on top of the button, in white.
6. Add a small text under the button: `Forgot your password?`

Leave the same space between each group. Equal spacing makes a simple screen look calm.

### Step 5: Check the contrast

**Contrast** is the difference in brightness between text and its background. For normal text, the web accessibility standard (WCAG, level AA) asks for a ratio of at least 4.5 to 1. Copy both colour values into a contrast checker and write down the result. White text on `#1F5C4A` gives about 7.8 to 1, so this button passes.

### Step 6: Make components

1. Select the button's rectangle and its text together.
2. Press `Ctrl + K`, or right-click and choose **Create component**.
3. Name it `Button/Primary`. The slash puts it in a group called `Button`.
4. Do the same with one input field. Name it `Field/Text`.
5. Replace the second field with a copy of the component.

Now change the fill of the main button. Watch the copies follow.

### Step 7: Draw the second screen

Draw another board of the same size and call it `Home`. Add a heading, `Welcome back`. That is enough for now.

### Step 8: Connect the screens

1. Open the **Prototype** tab in the right sidebar.
2. Select the button on the `Login` board.
3. Drag the connection from the button to the `Home` board.
4. Check the settings: the trigger is **On click** and the action is **Navigate to**.

Penpot marks the first board as the start of a **flow**, which is one path through your screens.

### Step 9: Play it

Press the play button at the top right. View mode opens. Click **Sign in**. You should arrive at `Home`.

A prototype only pretends. It does not check a password or save anything. Tell people this before they test it.

### Step 10: Share it and collect comments

You can work with others in two ways:

- **Invite them to your team.** Choose a role. A *viewer* can view, comment and inspect. An *editor* can change files. An *admin* can also manage members. Give each person the lowest role that lets them do their work.
- **Send a prototype link.** In View mode, press **Share**, then **Get link**. Anyone with the link can open the prototype, even without an account. You choose which pages it shows, and whether people can comment or inspect code.

A shared link is public to everyone who has it. Do not put real customer data, passwords or private plans in a design you share. You can destroy the link when you no longer need it.

### Step 11: Look at it as a developer does

Open the **Inspect** tab. Select the button. You can read its size, colours and text style. Hover over another layer to see the distance between them. The code tab shows CSS, HTML and SVG for the selected layer.

Treat that code as a reference, not as a finished page. It does not know how the page should behave, what a screen reader should say or what happens when sign-in fails. Write those things down beside the design.

## 4. Worked example: TrailMug

TrailMug is fictional. The numbers below are invented examples.

A café owner wants to know how the returned cups are going. The team designs a small dashboard for her. They begin with one sentence: "A café owner can see today's returns and spot a problem in 10 seconds."

They use one board, 1440 wide and 900 high:

![Dashboard for a café. A side menu lists Overview, Returns, Reports and Settings. Under the heading Today are three cards: Cups late 2, marked Needs a look; Cups returned 14; Cups out 30. Below them, a table lists the latest returns with time, cup and status.](/examples/penpot-for-beginners/dashboard.svg)

The board has four areas:

| Area | What it holds | Why |
|---|---|---|
| Side menu | Overview, Returns, Reports, Settings | She can move between pages |
| Heading | "Today" and the café's name | She knows what she is looking at |
| Three cards | Cups late: 2. Cups returned: 14. Cups out: 30 | The numbers she asked for |
| Table | The latest returns, with time and status | She can check a detail |

**Components.** They draw one card with a label and a number and save it as `Card/Number`. The other two cards are copies with different text. When they change the corner of the main card, all three change.

**States.** They draw a second board for a new café with no returns yet. It says: "No cups returned yet. The first one will show here." Many designs forget this empty state.

![The same dashboard with no data. The three cards show 0, and the table area says: No cups returned yet. The first one will show here.](/examples/penpot-for-beginners/dashboard-empty.svg)

**Prototype.** They connect **Reports** in the side menu to a simple reports board.

**Test.** They ask one person: "Is anything wrong today?" The person looks at the biggest card first and misses the late cups. The team moves "Cups late" to the first position and adds the words "Needs a look" with an exclamation mark. They do not use colour alone, because some people cannot see the difference. The picture above shows the design after this change.

The practice file has these boards on its second page.

## 5. Working with AI agents on this

**What do I decide here?** Who the screen is for, what they must be able to do, the words and what is good enough.

**What do I delegate?** Lists, options and first builds. For example:

- "List the states this login screen needs that I have not drawn."
- "Suggest three layouts for this dashboard, in words. Use only the content I give you."
- "Build this screen as HTML and CSS from my design notes."

**A brief you can adapt:**

```text
Build the login screen described below as one HTML file with CSS.
Size and spacing: use the values in design/penpot/handover.md.
Words: use only the words in that file. Do not add features.
States to build: empty, filled, wrong password, loading.
Every field needs a visible label linked to its input.
It must work with a keyboard only and at 390 px width.
Do not connect it to a real sign-in service.
Give me the file and a list of anything that was not clear.
```

**How do I verify what comes back?** Open the page beside your design. Compare sizes, colours and words in inspect mode. Use the page with the keyboard only. Try each state. Look for anything you did not ask for.

**Which other disciplines are involved?** Ask an engineer what is hard to build. Ask someone from security about sign-in and password reset. Ask a person who uses assistive technology, if you can, to try the page.

**Where this sits on the ladder.** This lesson is mostly on the **use** rung: you work with one agent, step by step. When you hand over a full screen with a brief and checks, you move to **delegate**.

**Disclose.** Say where AI helped, for example: "AI use: the list of missing states and the first HTML build. I drew the screens and checked the result." Read [Disclose AI use](/library/disclose-ai-use).

## 6. Common mistakes

- **Drawing outside a board.** It will not show in View mode.
- **Starting with colour.** Get the layout and the words right first.
- **Copying a button by hand.** Make a component, or you will fix the same thing ten times.
- **Detaching copies too early.** A detached copy no longer follows its main component.
- **Drawing only the happy path.** Draw the error, the empty screen and the loading screen too.
- **Pale grey text.** Check the contrast.
- **Giving everyone the editor role.** Reviewers can comment as viewers.
- **Treating inspect code as finished code.** It describes how the design looks, not how the product works.

## 7. Practice: design a dashboard

Design a dashboard for your own product, or for TrailMug.

1. Write one sentence: "A (person) can (do something) on this screen."
2. Draw one board with a menu, a heading, three number cards and a table.
3. Make the card and the menu item into components.
4. Draw the empty state on a second board.
5. Connect at least two boards into a prototype.
6. Ask one person to complete one task. Stay silent and write down what they do.
7. Change one thing because of what you saw.
8. Ask an agent to build the screen from your notes. Compare the result with your design.

**Deliverable:** in `design/penpot/` in your git repo:

- `handover.md`: your sentence, the sizes, the colours, the words, the states and what happens on each click.
- An image of each board, each with a text alternative in `handover.md`.
- `test-notes.md`: what the person did and what you changed. Do not write their name.
- `review.md`: where the agent's build matched your design and where it did not.
- Your AI-use line.

**Check:** give `handover.md` to someone who has not seen the design. Ask what happens when the password is wrong, or when there is no data. If they cannot answer, add it.

## 8. Checklist

- [ ] Every screen is inside a named board.
- [ ] I used real words, not placeholder text.
- [ ] I checked the contrast of my text and wrote down the result.
- [ ] My button, field and card are components.
- [ ] I drew at least one error or empty state.
- [ ] My prototype works from start to finish in View mode.
- [ ] I tested it with one person and changed something.
- [ ] I checked who can open my shared link.
- [ ] I compared the built screen with the design.
- [ ] I recorded my AI use.

## 9. Further learning

The links below are all official Penpot guides. Start with the interface tour and keep it open while you practise. Then read about layers, components and prototyping. Read the design tokens guide last: tokens are named values, such as a brand colour, that design and code can share. For a larger example, download the Penpot file in the [UX pathway](/katas/ux-pathway) and look at how its screens are built.
