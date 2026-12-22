import { type Task } from "./types";

export function moveTask(tasks: Task[], draggedId: string, targetId: string) {
  const from = tasks.findIndex((t) => t.id === draggedId);
  const to = tasks.findIndex((t) => t.id === targetId);
  if (from === -1 || to === -1) return tasks;

  // Copy, never splice `tasks` itself: it is the props/state array of the list.
  // TaskList calls moveTask twice per drop (ids for the server, then the
  // useOptimistic reducer) on the same array. Dropping A onto C in [A, B, C, D]:
  //   without a copy: 1st call -> [B, C, A, D] (right, sent to the server), but
  //     the props array itself is now [B, C, A, D]; the 2nd call starts from
  //     that and moves A again -> [B, A, C, D] (wrong order on screen until
  //     fresh props arrive from the server). A failed action would also roll
  //     back to the corrupted array instead of the original order.
  //   with a copy: both calls start from [A, B, C, D] and agree.
  const result = [...tasks];
  const [moved] = result.splice(from, 1); // remove dragged item from array, splice returns an array of removed items, so we destructure to get the first (and only) item
  result.splice(to, 0, moved); // add dragged item to the array in the new index
  return result;
}
