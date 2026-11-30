# Explaining cross join trick

See: `src/features/tasks/mutations.ts`;

```ts
`INSERT INTO tasks (name, project_id, status_id)
     SELECT $1, pm.project_id, s.id
       FROM project_members pm
       CROSS JOIN statuses s
      WHERE pm.project_id = $2
        AND pm.user_id = $3
        AND s.name = 'todo'
     RETURNING id`,
    [input.name, input.projectId, userId],
```

Following is the same but without cross join (probably a better way, as it is more readable):

```sql
INSERT INTO tasks (name, project_id, status_id)
SELECT $1, $2, (SELECT id FROM statuses WHERE name = 'todo')
WHERE EXISTS (
SELECT 1 FROM project_members
WHERE project_id = $2 AND user_id = $3
)
RETURNING id
```

## What CROSS JOIN is

It pairs every row of the left table with every row of the right table, with no ON condition. This is called a Cartesian product. With 3 rows on the left and 3 on the right, you get 9.

Here, though, the WHERE clause cuts both sides down before it matters:

project_members rows matching project+user: (P1, Alice) -> 1 row (or 0 if not a member)
statuses rows matching name = 'todo': (1, 'todo') -> 1 row

cross join result: (P1, Alice, 1, 'todo') -> 1 row

If the user isn't a member, the left side has 0 rows. Zero times one is zero, so the cross join yields no rows and nothing is inserted.
