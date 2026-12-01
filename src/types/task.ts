export interface Task {
    id: number;
    title: string;
    description: string | null;
    completed: boolean;
    user_id: number;
    created_at: Date;
}

export interface CreateTaskInput {
    title: string;
    description?: string | null;
    user_id: number;
}

export interface UpdateTaskInput {
    title?: string;
    description?: string | null;
    completed?: boolean;
}