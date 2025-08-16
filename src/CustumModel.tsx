import React from 'react'
import {
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    FormControl,
    InputLabel,
    MenuItem,
    Select,
    TextField,
} from "@mui/material";
interface Task {
    id: string;
    name: string;
    start: string; // ISO date (yyyy-MM-dd)
    end: string; // ISO date (yyyy-MM-dd)
    category: Category;
}
export type DraftTask = Omit<Task, "id">;
interface CustomModelProps {
    open: boolean;
    close: () => void;
    draftTask: DraftTask;
    setDraftTask: React.Dispatch<React.SetStateAction<DraftTask>>;
    CATEGORIES: Category[];
    modalMode: "create" | "edit";
    handleCreate: () => void;
    handleEdit: () => void;
}

type Category = "To Do" | "In Progress" | "Review" | "Completed";
export function CustomModel({ open, close, draftTask, setDraftTask, CATEGORIES, modalMode, handleCreate, handleEdit }: CustomModelProps) {
    return (
        <div>
            <Dialog open={open} onClose={close}>
                <DialogTitle>
                    {modalMode === "create" ? "Create Task" : "Edit Task"}
                </DialogTitle>
                <DialogContent>
                    <TextField
                        fullWidth
                        margin="dense"
                        label="Task Name"
                        value={draftTask.name}
                        onChange={(e) =>
                            setDraftTask({ ...draftTask, name: e.target.value })
                        }
                    />
                    <TextField
                        fullWidth
                        margin="dense"
                        type="date"
                        label="Start"
                        InputLabelProps={{ shrink: true }}
                        value={draftTask.start}
                        onChange={(e) =>
                            setDraftTask({ ...draftTask, start: e.target.value })
                        }
                    />
                    <TextField
                        fullWidth
                        margin="dense"
                        type="date"
                        label="End"
                        InputLabelProps={{ shrink: true }}
                        value={draftTask.end}
                        onChange={(e) =>
                            setDraftTask({ ...draftTask, end: e.target.value })
                        }
                    />
                    <FormControl fullWidth margin="dense">
                        <InputLabel>Category</InputLabel>
                        <Select
                            value={draftTask.category}
                            onChange={(e) =>
                                setDraftTask({ ...draftTask, category: e.target.value as Category })
                            }
                        >
                            {CATEGORIES.map((c) => (
                                <MenuItem key={c} value={c}>
                                    {c}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                </DialogContent>
                <DialogActions>
                    <Button onClick={close}>Cancel</Button>
                    <Button
                        onClick={modalMode === "create" ? handleCreate : handleEdit}
                        variant="contained"
                    >
                        {modalMode === "create" ? "Create" : "Save"}
                    </Button>
                </DialogActions>
            </Dialog>
        </div>
    )
}
