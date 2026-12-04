# Learn React and TypeScript from this tracker

You already know JavaScript: values, functions, events, arrays, and the DOM. This app adds two things.

React calls your functions again when data changes, and updates the page to match what they return. You stop finding nodes and setting `textContent`.

TypeScript describes the shapes those functions pass around, then checks the calls before the browser runs them.

Read the files in this order. After each section, run the app and do the exercise before moving on.

```bash
npm install
npm run dev
```

Type errors show up in the editor and from `npm run typecheck`.

## 1. Next.js owns the document

Open `src/app/layout.tsx` and `src/app/page.tsx`.

`layout.tsx` is the HTML document. Next renders `<html>` and `<body>` on the server and puts the page inside `{children}`. `metadata` sets the browser tab title. `page.tsx` is the `/` route. It returns `<App />`.

`src/App.tsx` begins with `'use client'`. That component, and the form and board it imports, run in the browser because they use state and events. `page.tsx` stays a server file whose job is to place that client app on the route.

`localStorage` is missing while Next renders on the server. `App` starts from an empty list, then a `useEffect` loads the saved applications after the browser takes over. A second effect waits for `ready` before saving, so the server pass does not replace your stored list with `[]`.

**Exercise.** Change the `title` in `layout.tsx`, save, and look at the browser tab. Then put it back. Next refreshes the page for you.

## 2. The data model is the TypeScript

Open `src/applications.ts` and ignore the functions for a minute. Read the types at the top.

`Status` is not `string`. It is exactly `'saved' | 'applied' | 'interview' | 'offer' | 'rejected'`. That union is derived from the `STATUSES` array:

```ts
export type Status = (typeof STATUSES)[number]['id'];
```

Read it from the inside. `typeof STATUSES` is the type of the array. `[number]` means "any element of that array." `['id']` means "the `id` field of that element." Because the array is `as const`, those ids stay specific strings instead of widening to `string`.

`ApplicationDraft` is the form fields. `Application` is a draft plus an `id`. A saved row is an `Application`. The form edits an `ApplicationDraft`, because a brand-new row does not have an id until `App` creates one.

`isStatus` and `isApplication` are type predicates: `value is Status`. After the `if` passes, TypeScript treats the value as that type. `JSON.parse` is typed as `any` in the standard library, which turns checking off, so `loadApplications` immediately stores the result in `unknown` and narrows it with `isApplication`. That is the habit to copy. Data from `localStorage`, `fetch`, or a form event arrives untyped. You narrow it at the boundary, and the rest of the app can trust it.

**Exercise.** In `sampleApplications`, change Harbor's status from `'saved'` to `'phone'`. Run `npm run typecheck` and read the error: `'phone'` is not a `Status`. Then add `{ id: 'phone', label: 'Phone' }` to `STATUSES` and run the check again. Load the app and move a card to Phone. One array entry updates the type, the form options, and the board columns.

## 3. A component is a function of its arguments

Open `src/components/Board.tsx`.

`Board` receives `columns`, `onEdit`, `onStatus`, and `onRemove`. In JavaScript you would call `Board(props)`. JSX is that call. The parent decides the data and the behavior. `Board` decides the markup.

`columns.map` is the same array method you already use. `key={column.id}` tells React which column is which when the list changes. Use a stable id. Using the array index breaks identity when the list is filtered.

`onEdit(application.id)` is a callback, the same idea as passing a function into `addEventListener`, except the parent owns the data. `Board` does not splice the array itself.

**Exercise.** In the card, render the role in uppercase with `application.role.toUpperCase()`. Reload, look at the board, then revert it. You changed the returned elements. You did not query the DOM.

## 4. State is the data that causes a re-run

Open `src/App.tsx`.

`useState` returns the current value and a setter. `applications` is not a `let` you can reassign. Reassigning a local variable changes nothing on screen, because React does not know you did it. `setApplications` schedules another run of `App`, and React keeps the new array until the next update.

The setter form `setApplications((current) => current.filter(...))` receives the latest array. Use that form when the next value depends on the previous one. The same rule you already know for `const next = items.filter(...)` still applies: these updates copy the array. They do not mutate it.

Three values in this file are not state:

- `editing` is a find on `applications`.
- `visible` is a filter of `applications`.
- `columns` is `visible` grouped by status.

If you can compute it from state, compute it during render. `useMemo` caches `visible` between renders. Deleting `useMemo` and leaving the filter inline still produces the right list. The hook is an optimization, not the source of the data.

Two effects run after render. The first loads saved applications once and sets `ready`. The second calls `saveApplications` when `applications` changes, and it returns immediately until `ready` is true. Writing to `localStorage` during render would be a side effect in the middle of calculating the UI. The effect keeps that write outside the calculation. The array `[applications, ready]` means "run again when either value changes."

The form's `key` is the other React-specific line:

```tsx
key={editing ? editing.id : `new-${formKey}`}
```

`ApplicationForm` keeps its own `useState(initial)`. `useState` uses `initial` on the first run only. Changing the `key` throws that component away and creates a new one, which is how Edit loads the chosen row and how Add clears the fields after a save.

**Exercise.** Add a line under the role count that shows how many visible rows match the current search, using `visible.length`. The header count should stay `applications.length`. Search for "lumen" and confirm the two numbers differ. You are displaying derived data, so this should not need a new `useState`.

## 5. Events are still events

Open `src/components/ApplicationForm.tsx`.

`handleSubmit` receives a form event. `preventDefault` is the same method you already call. `FormEvent<HTMLFormElement>` is the TypeScript name for that event.

`update` is a generic function. `Field extends keyof ApplicationDraft` means the first argument must be a key of the draft, and the second argument must be the type of that key. `update('company', event.target.value)` checks out because `company` is a `string`. `update('status', event.target.value)` does not, because a select's value is `string` and `status` is `Status`. `isStatus` is the narrow that makes the call legal.

**Exercise.** Require the link, when it is not empty, to start with `https://`. Show a sentence in the existing error paragraph when it does not. Confirm `npm run typecheck` still passes, then try an `http://` link in the browser.

## What to ignore for now

This project has one route, `/`, from `src/app/page.tsx`. It has no data cache and no global store. The ideas above are the ones this app is for.

When you review other React code, ask three questions:

1. What state does this component own, and what is computed from that state?
2. Which child components receive data, and which callbacks can change it?
3. Where does outside data enter, and where is it narrowed into a type?
