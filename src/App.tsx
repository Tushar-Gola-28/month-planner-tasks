// import React, { useEffect, useMemo, useRef, useState } from "react";
// import {
//   format,
//   startOfMonth,
//   endOfMonth,
//   startOfWeek,
//   endOfWeek,
//   addDays,
//   isSameDay,
//   isSameMonth,
//   addMonths,
//   differenceInCalendarDays,
//   parseISO,
//   isWithinInterval,
//   isBefore,
//   isAfter,
// } from "date-fns";
// import {
//   Box,
//   Button,
//   Checkbox,
//   Dialog,
//   DialogActions,
//   DialogContent,
//   DialogTitle,
//   FormControl,
//   InputLabel,
//   MenuItem,
//   Select,
//   TextField,
//   Typography,
// } from "@mui/material";

// // --- Types ---
// type Category = "To Do" | "In Progress" | "Review" | "Completed";

// interface Task {
//   id: string;
//   name: string;
//   start: string; // ISO date (yyyy-MM-dd)
//   end: string; // ISO date (yyyy-MM-dd)
//   category: Category;
// }

// // --- Utilities ---
// const toISO = (d: Date) => format(d, "yyyy-MM-dd");

// const CATEGORIES: Category[] = ["To Do", "In Progress", "Review", "Completed"];

// const categoryColors: Record<Category, string> = {
//   "To Do": "#e0e0e0",
//   "In Progress": "#90caf9",
//   Review: "#ffb74d",
//   Completed: "#81c784",
// };

// // LocalStorage helpers
// const LS_KEY = "month-planner-tasks-v1";
// const saveTasks = (tasks: Task[]) =>
//   localStorage.setItem(LS_KEY, JSON.stringify(tasks));
// const loadTasks = (): Task[] => {
//   try {
//     const raw = localStorage.getItem(LS_KEY);
//     if (!raw) return [];
//     const parsed: Task[] = JSON.parse(raw);
//     return parsed;
//   } catch {
//     return [];
//   }
// };

// // --- Main Component ---
// export default function App() {
//   const today = new Date();
//   const [currentMonth, setCurrentMonth] = useState<Date>(startOfMonth(today));
//   const [tasks, setTasks] = useState<Task[]>(() => loadTasks());

//   const [isSelecting, setIsSelecting] = useState(false);
//   const [selectStartISO, setSelectStartISO] = useState<string | null>(null);
//   const [selectEndISO, setSelectEndISO] = useState<string | null>(null);

//   const [modalOpen, setModalOpen] = useState(false);
//   const [modalMode, setModalMode] = useState<"create" | "edit">("create");
//   const [draftTask, setDraftTask] = useState<Omit<Task, "id">>({
//     name: "",
//     start: toISO(today),
//     end: toISO(today),
//     category: "To Do",
//   });
//   const [editingId, setEditingId] = useState<string | null>(null);

//   const [search, setSearch] = useState("");
//   const [categoryFilter, setCategoryFilter] = useState<Record<Category, boolean>>({
//     "To Do": true,
//     "In Progress": true,
//     Review: true,
//     Completed: true,
//   });
//   const [timeFilter, setTimeFilter] = useState<0 | 7 | 14 | 21>(0);

//   const [draggingId, setDraggingId] = useState<string | null>(null);
//   const draggingTaskRef = useRef<Task | null>(null);

//   const [resizing, setResizing] = useState<null | { id: string; edge: "left" | "right" }>(
//     null
//   );

//   const monthStart = startOfMonth(currentMonth);
//   const monthEnd = endOfMonth(currentMonth);
//   const gridStart = startOfWeek(monthStart, { weekStartsOn: 0 });
//   const gridEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });

//   const days: Date[] = useMemo(() => {
//     const arr: Date[] = [];
//     let d = gridStart;
//     while (!isAfter(d, gridEnd)) {
//       arr.push(d);
//       d = addDays(d, 1);
//     }
//     return arr;
//   }, [gridStart.getTime(), gridEnd.getTime()]);

//   useEffect(() => {
//     saveTasks(tasks);
//   }, [tasks]);

//   // --- Filters ---
//   const filteredTasks = useMemo(() => {
//     const term = search.trim().toLowerCase();
//     const now = today;
//     const maxDate = timeFilter ? addDays(now, timeFilter) : null;
//     return tasks.filter((t) => {
//       if (!categoryFilter[t.category]) return false;
//       if (term && !t.name.toLowerCase().includes(term)) return false;
//       if (maxDate) {
//         const interval = { start: now, end: maxDate };
//         const startDate = parseISO(t.start);
//         const endDate = parseISO(t.end);
//         const overlaps =
//           isWithinInterval(startDate, interval) ||
//           isWithinInterval(endDate, interval) ||
//           (isBefore(startDate, interval.start) &&
//             isAfter(endDate, interval.end));
//         if (!overlaps) return false;
//       }
//       return true;
//     });
//   }, [tasks, search, categoryFilter, timeFilter]);

//   // --- Task Creation ---
//   const createTaskFromSelection = () => {
//     if (!selectStartISO || !selectEndISO) return;
//     const startISO =
//       selectStartISO <= selectEndISO ? selectStartISO : selectEndISO;
//     const endISO =
//       selectStartISO <= selectEndISO ? selectEndISO : selectStartISO;
//     setDraftTask({ name: "", start: startISO, end: endISO, category: "To Do" });
//     setModalMode("create");
//     setModalOpen(true);
//   };

//   const handleCreate = () => {
//     if (!draftTask.name.trim()) return;
//     const newTask: Task = { id: crypto.randomUUID(), ...draftTask };
//     setTasks((prev) => [...prev, newTask]);
//     setModalOpen(false);
//   };

//   const openEditCategory = (task: Task) => {
//     setDraftTask({
//       name: task.name,
//       start: task.start,
//       end: task.end,
//       category: task.category,
//     });
//     setEditingId(task.id);
//     setModalMode("edit");
//     setModalOpen(true);
//   };

//   const handleEdit = () => {
//     if (!editingId) return;
//     setTasks((prev) =>
//       prev.map((t) =>
//         t.id === editingId
//           ? { ...t, name: draftTask.name, category: draftTask.category }
//           : t
//       )
//     );
//     setModalOpen(false);
//     setEditingId(null);
//   };

//   // --- Selection ---
//   const mouseDownDay = (d: Date) => (e: React.MouseEvent) => {
//     if ((e.target as HTMLElement).closest("[data-task]")) return;
//     setIsSelecting(true);
//     const iso = toISO(d);
//     setSelectStartISO(iso);
//     setSelectEndISO(iso);
//   };

//   const mouseEnterDay = (d: Date) => (e: React.MouseEvent) => {
//     if (!isSelecting) return;
//     setSelectEndISO(toISO(d));
//   };

//   const mouseUpGrid = () => {
//     if (isSelecting) {
//       setIsSelecting(false);
//       createTaskFromSelection();
//     }
//   };

//   // --- Drag & Drop ---
//   const onTaskDragStart = (task: Task) => (e: React.MouseEvent) => {
//     e.stopPropagation();
//     draggingTaskRef.current = task;
//     setDraggingId(task.id);
//     document.body.style.cursor = "grabbing";
//   };

//   const onTaskDragMove = (day: Date) => {
//     if (!draggingTaskRef.current) return;
//     setTasks((prev) => {
//       const t = draggingTaskRef.current!;
//       const duration = differenceInCalendarDays(
//         parseISO(t.end),
//         parseISO(t.start)
//       );
//       const newStart = toISO(day);
//       const newEnd = toISO(addDays(day, duration));
//       return prev.map((x) =>
//         x.id === t.id ? { ...x, start: newStart, end: newEnd } : x
//       );
//     });
//   };

//   const onTaskDragEnd = () => {
//     draggingTaskRef.current = null;
//     setDraggingId(null);
//     document.body.style.cursor = "default";
//   };

//   useEffect(() => {
//     const handleUp = () => onTaskDragEnd();
//     window.addEventListener("mouseup", handleUp);
//     return () => window.removeEventListener("mouseup", handleUp);
//   }, []);

//   // --- Resizing ---
//   const onResizeStart = (task: Task, edge: "left" | "right") => (e: React.MouseEvent) => {
//     e.stopPropagation();
//     setResizing({ id: task.id, edge });
//   };

//   const onResizeOverDay = (day: Date) => {
//     if (!resizing) return;
//     setTasks((prev) =>
//       prev.map((t) => {
//         if (t.id !== resizing.id) return t;
//         if (resizing.edge === "left") {
//           const newStart = toISO(day);
//           const start = parseISO(newStart);
//           const end = parseISO(t.end);
//           if (isAfter(start, end)) return t;
//           return { ...t, start: newStart };
//         } else {
//           const newEnd = toISO(day);
//           const start = parseISO(t.start);
//           const end = parseISO(newEnd);
//           if (isBefore(end, start)) return t;
//           return { ...t, end: newEnd };
//         }
//       })
//     );
//   };
//   const onResizeEnd = () => setResizing(null);

//   // --- Helpers ---
//   const isInSelection = (d: Date) => {
//     if (!selectStartISO || !selectEndISO) return false;
//     const s = parseISO(selectStartISO);
//     const e = parseISO(selectEndISO);
//     const [start, end] = isBefore(s, e) ? [s, e] : [e, s];
//     return isWithinInterval(d, { start, end });
//   };

//   const tasksByDay = useMemo(() => {
//     const map = new Map<string, Task[]>();
//     days.forEach((d) => map.set(toISO(d), []));
//     filteredTasks.forEach((t) => {
//       let d = parseISO(t.start);
//       const end = parseISO(t.end);
//       while (!isAfter(d, end)) {
//         const key = toISO(d);
//         if (map.has(key)) map.get(key)!.push(t);
//         d = addDays(d, 1);
//       }
//     });
//     return map;
//   }, [filteredTasks, days]);

//   const MAX_ROWS = 4;

//   return (
//     <Box p={2}>
//       <Box display="flex" justifyContent="space-between" mb={2}>
//         <Box display="flex" alignItems="center" gap={1}>
//           <Button
//             variant="outlined"
//             onClick={() => setCurrentMonth(addMonths(currentMonth, -1))}
//           >
//             Prev
//           </Button>
//           <Typography variant="h6">
//             {format(currentMonth, "MMMM yyyy")}
//           </Typography>
//           <Button
//             variant="outlined"
//             onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
//           >
//             Next
//           </Button>
//           <Button
//             variant="outlined"
//             onClick={() => setCurrentMonth(startOfMonth(today))}
//           >
//             Today
//           </Button>
//         </Box>
//         <Box display="flex" gap={1}>
//           <TextField
//             size="small"
//             label="Search tasks"
//             value={search}
//             onChange={(e) => setSearch(e.target.value)}
//           />
//           <FormControl size="small">
//             <InputLabel>Filter</InputLabel>
//             <Select
//               value={timeFilter}
//               label="Filter"
//               onChange={(e) => setTimeFilter(Number(e.target.value) as any)}
//             >
//               <MenuItem value={0}>All time</MenuItem>
//               <MenuItem value={7}>Within 1 week</MenuItem>
//               <MenuItem value={14}>Within 2 weeks</MenuItem>
//               <MenuItem value={21}>Within 3 weeks</MenuItem>
//             </Select>
//           </FormControl>
//         </Box>
//       </Box>

//       <Box display="flex" gap={2} mb={2}>
//         {CATEGORIES.map((cat) => (
//           <Box key={cat} display="flex" alignItems="center" gap={0.5}>
//             <Checkbox
//               checked={categoryFilter[cat]}
//               onChange={(e) =>
//                 setCategoryFilter((s) => ({
//                   ...s,
//                   [cat]: e.target.checked,
//                 }))
//               }
//             />
//             <Typography>{cat}</Typography>
//           </Box>
//         ))}
//       </Box>

//       <Box
//         display="grid"
//         gridTemplateColumns="repeat(7, 1fr)"
//         border={1}
//         onMouseUp={mouseUpGrid}
//       >
//         {days.map((d, idx) => {
//           const iso = toISO(d);
//           const dayTasks = tasksByDay.get(iso) || [];
//           const isToday = isSameDay(d, today);
//           const outside = !isSameMonth(d, currentMonth);
//           return (
//             <Box
//               key={iso}
//               borderRight={idx % 7 === 6 ? 0 : 1}
//               borderBottom={1}
//               p={1}
//               height={120}
//               bgcolor={outside ? "#f5f5f5" : "#fff"}
//               onMouseDown={mouseDownDay(d)}
//               onMouseEnter={mouseEnterDay(d)}
//               onMouseMove={() => {
//                 if (draggingId) onTaskDragMove(d);
//                 if (resizing) onResizeOverDay(d);
//                 if (isSelecting) setSelectEndISO(toISO(d));
//               }}
//             >
//               <Typography
//                 variant="caption"
//                 color={isToday ? "primary" : "textSecondary"}
//               >
//                 {format(d, "d")}
//               </Typography>
//               {isSelecting && isInSelection(d) && (
//                 <Box
//                   position="absolute"
//                   top={0}
//                   left={0}
//                   right={0}
//                   bottom={0}
//                   bgcolor="primary.main"
//                   opacity={0.2}
//                 />
//               )}
//               <Box mt={1} display="flex" flexDirection="column" gap={0.5}>
//                 {dayTasks.slice(0, MAX_ROWS).map((t) => (
//                   <Box
//                     key={t.id}
//                     data-task
//                     onMouseDown={onTaskDragStart(t)}
//                     sx={{
//                       background: categoryColors[t.category],
//                       p: 0.5,
//                       borderRadius: 1,
//                       cursor: draggingId === t.id ? "grabbing" : "grab",
//                       userSelect: "none",
//                       transition: "transform 0.15s ease",
//                     }}
//                   >
//                     <Typography variant="caption">{t.name}</Typography>
//                     <Button
//                       size="small"
//                       onClick={(e) => {
//                         e.stopPropagation();
//                         openEditCategory(t);
//                       }}
//                     >
//                       Edit
//                     </Button>
//                   </Box>
//                 ))}
//                 {dayTasks.length > MAX_ROWS && (
//                   <Typography variant="caption">
//                     +{dayTasks.length - MAX_ROWS} more…
//                   </Typography>
//                 )}
//               </Box>
//             </Box>
//           );
//         })}
//       </Box>

//       {/* Modal */}
//       <Dialog open={modalOpen} onClose={() => setModalOpen(false)}>
//         <DialogTitle>
//           {modalMode === "create" ? "Create Task" : "Edit Task"}
//         </DialogTitle>
//         <DialogContent>
//           <TextField
//             fullWidth
//             margin="dense"
//             label="Task Name"
//             value={draftTask.name}
//             onChange={(e) =>
//               setDraftTask({ ...draftTask, name: e.target.value })
//             }
//           />
//           <TextField
//             fullWidth
//             margin="dense"
//             type="date"
//             label="Start"
//             InputLabelProps={{ shrink: true }}
//             value={draftTask.start}
//             onChange={(e) =>
//               setDraftTask({ ...draftTask, start: e.target.value })
//             }
//           />
//           <TextField
//             fullWidth
//             margin="dense"
//             type="date"
//             label="End"
//             InputLabelProps={{ shrink: true }}
//             value={draftTask.end}
//             onChange={(e) =>
//               setDraftTask({ ...draftTask, end: e.target.value })
//             }
//           />
//           <FormControl fullWidth margin="dense">
//             <InputLabel>Category</InputLabel>
//             <Select
//               value={draftTask.category}
//               onChange={(e) =>
//                 setDraftTask({ ...draftTask, category: e.target.value as Category })
//               }
//             >
//               {CATEGORIES.map((c) => (
//                 <MenuItem key={c} value={c}>
//                   {c}
//                 </MenuItem>
//               ))}
//             </Select>
//           </FormControl>
//         </DialogContent>
//         <DialogActions>
//           <Button onClick={() => setModalOpen(false)}>Cancel</Button>
//           <Button
//             onClick={modalMode === "create" ? handleCreate : handleEdit}
//           >
//             {modalMode === "create" ? "Create" : "Save"}
//           </Button>
//         </DialogActions>
//       </Dialog>
//     </Box>
//   );
// }



import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  isSameDay,
  isSameMonth,
  addMonths,
  differenceInCalendarDays,
  parseISO,
  isWithinInterval,
  isBefore,
  isAfter,
} from "date-fns";
import {
  Box,
  Button,
  Checkbox,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography,
} from "@mui/material";
import { CustomModel } from "./CustumModel";

type Category = "To Do" | "In Progress" | "Review" | "Completed";

interface Task {
  id: string;
  name: string;
  start: string;
  end: string;
  category: Category;
}

const toISO = (d: Date) => format(d, "yyyy-MM-dd");

const CATEGORIES: Category[] = ["To Do", "In Progress", "Review", "Completed"];

const categoryColors: Record<Category, string> = {
  "To Do": "#e0e0e0",
  "In Progress": "#90caf9",
  Review: "#ffb74d",
  Completed: "#81c784",
};

const LS_KEY = "month-planner-tasks-v1";
const saveTasks = (tasks: Task[]) =>
  localStorage.setItem(LS_KEY, JSON.stringify(tasks));
const loadTasks = (): Task[] => {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return [];
    const parsed: Task[] = JSON.parse(raw);
    return parsed;
  } catch {
    return [];
  }
};

// --- Main Component ---
export default function App() {
  const today = new Date();
  const [currentMonth, setCurrentMonth] = useState<Date>(startOfMonth(today));
  const [tasks, setTasks] = useState<Task[]>(() => loadTasks());

  const [isSelecting, setIsSelecting] = useState(false);
  const [selectStartISO, setSelectStartISO] = useState<string | null>(null);
  const [selectEndISO, setSelectEndISO] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [draftTask, setDraftTask] = useState<Omit<Task, "id">>({
    name: "",
    start: toISO(today),
    end: toISO(today),
    category: "To Do",
  });
  const [editingId, setEditingId] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<Record<Category, boolean>>({
    "To Do": true,
    "In Progress": true,
    Review: true,
    Completed: true,
  });
  const [timeFilter, setTimeFilter] = useState<0 | 7 | 14 | 21>(0);

  const [draggingId, setDraggingId] = useState<string | null>(null);
  const draggingTaskRef = useRef<Task | null>(null);

  const [resizing, setResizing] = useState<null | { id: string; edge: "left" | "right" }>(
    null
  );

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const gridStart = startOfWeek(monthStart, { weekStartsOn: 0 });
  const gridEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });

  const days: Date[] = useMemo(() => {
    const arr: Date[] = [];
    let d = gridStart;
    while (!isAfter(d, gridEnd)) {
      arr.push(d);
      d = addDays(d, 1);
    }
    return arr;
  }, [gridStart.getTime(), gridEnd.getTime()]);

  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  // --- Filters ---
  const filteredTasks = useMemo(() => {
    const term = search.trim().toLowerCase();
    const now = today;
    const maxDate = timeFilter ? addDays(now, timeFilter) : null;
    return tasks.filter((t) => {
      if (!categoryFilter[t.category]) return false;
      if (term && !t.name.toLowerCase().includes(term)) return false;
      if (maxDate) {
        const interval = { start: now, end: maxDate };
        const startDate = parseISO(t.start);
        const endDate = parseISO(t.end);
        const overlaps =
          isWithinInterval(startDate, interval) ||
          isWithinInterval(endDate, interval) ||
          (isBefore(startDate, interval.start) &&
            isAfter(endDate, interval.end));
        if (!overlaps) return false;
      }
      return true;
    });
  }, [tasks, search, categoryFilter, timeFilter]);

  // --- Task Creation ---
  const createTaskFromSelection = () => {
    if (!selectStartISO || !selectEndISO) return;
    const startISO =
      selectStartISO <= selectEndISO ? selectStartISO : selectEndISO;
    const endISO =
      selectStartISO <= selectEndISO ? selectEndISO : selectStartISO;
    setDraftTask({ name: "", start: startISO, end: endISO, category: "To Do" });
    setModalMode("create");
    setModalOpen(true);
  };

  const handleCreate = () => {
    if (!draftTask.name.trim()) return;
    const newTask: Task = { id: crypto.randomUUID(), ...draftTask };
    setTasks((prev) => [...prev, newTask]);
    setModalOpen(false);
  };

  const openEditCategory = (task: Task) => {
    setDraftTask({
      name: task.name,
      start: task.start,
      end: task.end,
      category: task.category,
    });
    setEditingId(task.id);
    setModalMode("edit");
    setModalOpen(true);
  };

  const handleEdit = () => {
    if (!editingId) return;
    setTasks((prev) =>
      prev.map((t) =>
        t.id === editingId
          ? { ...t, name: draftTask.name, category: draftTask.category }
          : t
      )
    );
    setModalOpen(false);
    setEditingId(null);
  };

  // --- Selection ---
  const mouseDownDay = (d: Date) => (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest("[data-task]")) return;
    setIsSelecting(true);
    const iso = toISO(d);
    setSelectStartISO(iso);
    setSelectEndISO(iso);
  };

  const mouseEnterDay = (d: Date) => (e: React.MouseEvent) => {
    if (!isSelecting) return;
    setSelectEndISO(toISO(d));
  };

  const mouseUpGrid = () => {
    if (isSelecting) {
      setIsSelecting(false);
      createTaskFromSelection();
    }
  };

  // --- Drag & Drop ---
  const onTaskDragStart = (task: Task) => (e: React.MouseEvent) => {
    e.stopPropagation();
    draggingTaskRef.current = task;
    setDraggingId(task.id);
    document.body.style.cursor = "grabbing";
  };

  const onTaskDragMove = (day: Date) => {
    if (!draggingTaskRef.current) return;
    setTasks((prev) => {
      const t = draggingTaskRef.current!;
      const duration = differenceInCalendarDays(
        parseISO(t.end),
        parseISO(t.start)
      );
      const newStart = toISO(day);
      const newEnd = toISO(addDays(day, duration));
      return prev.map((x) =>
        x.id === t.id ? { ...x, start: newStart, end: newEnd } : x
      );
    });
  };

  const onTaskDragEnd = () => {
    draggingTaskRef.current = null;
    setDraggingId(null);
    document.body.style.cursor = "default";
  };

  useEffect(() => {
    const handleUp = () => onTaskDragEnd();
    window.addEventListener("mouseup", handleUp);
    return () => window.removeEventListener("mouseup", handleUp);
  }, []);

  // --- Resizing ---
  const onResizeStart = (task: Task, edge: "left" | "right") => (e: React.MouseEvent) => {
    e.stopPropagation();
    setResizing({ id: task.id, edge });
  };

  const onResizeOverDay = (day: Date) => {
    if (!resizing) return;
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== resizing.id) return t;
        if (resizing.edge === "left") {
          const newStart = toISO(day);
          const start = parseISO(newStart);
          const end = parseISO(t.end);
          if (isAfter(start, end)) return t;
          return { ...t, start: newStart };
        } else {
          const newEnd = toISO(day);
          const start = parseISO(t.start);
          const end = parseISO(newEnd);
          if (isBefore(end, start)) return t;
          return { ...t, end: newEnd };
        }
      })
    );
  };

  // --- Helpers ---
  const isInSelection = (d: Date) => {
    if (!selectStartISO || !selectEndISO) return false;
    const s = parseISO(selectStartISO);
    const e = parseISO(selectEndISO);
    const [start, end] = isBefore(s, e) ? [s, e] : [e, s];
    return isWithinInterval(d, { start, end });
  };

  const tasksByDay = useMemo(() => {
    const map = new Map<string, Task[]>();
    days.forEach((d) => map.set(toISO(d), []));
    filteredTasks.forEach((t) => {
      let d = parseISO(t.start);
      const end = parseISO(t.end);
      while (!isAfter(d, end)) {
        const key = toISO(d);
        if (map.has(key)) map.get(key)!.push(t);
        d = addDays(d, 1);
      }
    });
    return map;
  }, [filteredTasks, days]);

  const MAX_ROWS = 4;

  return (
    <Box p={2}>
      <Box display="flex" justifyContent="space-between" mb={2}>
        <Box display="flex" alignItems="center" gap={1}>
          <Button
            variant="outlined"
            onClick={() => setCurrentMonth(addMonths(currentMonth, -1))}
          >
            Prev
          </Button>
          <Typography variant="h6">
            {format(currentMonth, "MMMM yyyy")}
          </Typography>
          <Button
            variant="outlined"
            onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
          >
            Next
          </Button>
          <Button
            variant="outlined"
            onClick={() => setCurrentMonth(startOfMonth(today))}
          >
            Today
          </Button>
        </Box>
        <Box display="flex" gap={1}>
          <TextField
            size="small"
            label="Search tasks"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <FormControl size="small">
            <InputLabel>Filter</InputLabel>
            <Select
              value={timeFilter}
              label="Filter"
              onChange={(e) => setTimeFilter(Number(e.target.value) as any)}
            >
              <MenuItem value={0}>All time</MenuItem>
              <MenuItem value={7}>Within 1 week</MenuItem>
              <MenuItem value={14}>Within 2 weeks</MenuItem>
              <MenuItem value={21}>Within 3 weeks</MenuItem>
            </Select>
          </FormControl>
        </Box>
      </Box>

      <Box display="flex" gap={2} mb={2}>
        {CATEGORIES.map((cat) => (
          <Box key={cat} display="flex" alignItems="center" gap={0.5}>
            <Checkbox
              checked={categoryFilter[cat]}
              onChange={(e) =>
                setCategoryFilter((s) => ({
                  ...s,
                  [cat]: e.target.checked,
                }))
              }
            />
            <Typography>{cat}</Typography>
          </Box>
        ))}
      </Box>

      <Box
        display="grid"
        gridTemplateColumns="repeat(7, 1fr)"
        border={1}
        onMouseUp={mouseUpGrid}
      >
        {days.map((d, idx) => {
          const iso = toISO(d);
          const dayTasks = tasksByDay.get(iso) || [];
          const isToday = isSameDay(d, today);
          const outside = !isSameMonth(d, currentMonth);
          return (
            <Box
              key={iso}
              position="relative" // ✅ FIX: needed for absolute highlight box
              borderRight={idx % 7 === 6 ? 0 : 1}
              borderBottom={1}
              p={1}
              height={120}
              bgcolor={outside ? "#f5f5f5" : "#fff"}
              onMouseDown={mouseDownDay(d)}
              onMouseEnter={mouseEnterDay(d)}
              onMouseMove={() => {
                if (draggingId) onTaskDragMove(d);
                if (resizing) onResizeOverDay(d);
                if (isSelecting) setSelectEndISO(toISO(d));
              }}
            >
              <Typography
                variant="caption"
                color={isToday ? "primary" : "textSecondary"}
              >
                {format(d, "d")}
              </Typography>

              {/* Selection highlight */}
              {isSelecting && isInSelection(d) && (
                <Box
                  position="absolute"
                  top={0}
                  left={0}
                  right={0}
                  bottom={0}
                  bgcolor="primary.main"
                  opacity={0.2}
                  zIndex={1}
                />
              )}

              {/* Tasks */}
              <Box mt={1} display="flex" flexDirection="column" gap={0.5} position="relative" zIndex={2}>
                {dayTasks.slice(0, MAX_ROWS).map((t) => (
                  <Box
                    key={t.id}
                    data-task
                    onMouseDown={onTaskDragStart(t)}
                    sx={{
                      background: categoryColors[t.category],
                      p: 0.5,
                      borderRadius: 1,
                      cursor: draggingId === t.id ? "grabbing" : "grab",
                      userSelect: "none",
                      transition: "transform 0.15s ease",
                    }}
                  >
                    <Typography variant="caption"
                      sx={{
                        display: "-webkit-box",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        WebkitLineClamp: 3,       // 👈 number of lines to allow
                        WebkitBoxOrient: "vertical",
                        lineHeight: "1.2em",      // optional, for tighter control
                        maxHeight: "4em",       // lines × lineHeight
                      }}
                    >{t.name}</Typography>
                    <Button
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        openEditCategory(t);
                      }}
                    >
                      Edit
                    </Button>
                  </Box>
                ))}
                {dayTasks.length > MAX_ROWS && (
                  <Typography variant="caption">
                    +{dayTasks.length - MAX_ROWS} more…
                  </Typography>
                )}
              </Box>
            </Box>
          );
        })}
      </Box>

      <CustomModel   {...{ open: modalOpen, close: () => setModalOpen(false), draftTask, setDraftTask, CATEGORIES, modalMode, handleCreate, handleEdit }} />
    </Box>
  );
}
