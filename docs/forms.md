# Forms handling

## What useActionState does not replace

`useActionState` holds only the result of the most recent action. It does not provide:

- Instant validation while typing or on blur, without a network round trip
- Tracking of which fields have been touched or changed (dirty state)
- Dynamic field arrays and multi-step wizards
- Controlled inputs with dependent fields

For simple forms, such as adding a single item, HTML attributes (`required`, `maxLength`) combined with server-side validation are sufficient. For forms with richer interaction, React Hook Form handles the client side, and the same zod schema runs inside the server action. Sharing the schema means the validation rules are defined once instead of duplicated.

## Uncontrolled fields reset after an action

React 19 resets uncontrolled form fields when an action finishes, even if the action returns an error. If the server rejects a submitted value, the input is cleared and the user loses what they typed. This is minor for a short form but frustrating for a long one. To prevent it, the action can return the submitted values with its error result, and the inputs can read them back as `defaultValue`.
