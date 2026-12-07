const { sortTasks, createTaskIdGenerator } = require("../utils/taskUtils");

const validStatuses = ["pending", "in-progress", "completed"];
const validPriorities = ["high", "medium", "low"];

// throws if status or priority has a wrong value (undefined is allowed)
const validate = ({ status, priority }) => {
  if (status !== undefined && !validStatuses.includes(status)) {
    throw new Error("status must be pending, in-progress or completed");
  }
  if (priority !== undefined && !validPriorities.includes(priority)) {
    throw new Error("priority must be high, medium or low");
  }
};

// in-memory database, tasks is private inside the closure
const createDatabase = ({ tasks: initialTasks = [] } = {}) => {
  const nextId = createTaskIdGenerator();

  // freeze the starting data so it can never be changed
  const startingTasks = Object.freeze(
    initialTasks.map((task) => Object.freeze({ ...task, id: nextId() }))
  );

  // never mutated, only replaced with a new array
  let tasks = startingTasks;

  const addTask = ({ title, subject, status = "pending", priority = "medium", dueDate = null } = {}) => {
    if (typeof title !== "string" || title === "") {
      throw new Error("title is required");
    }
    if (typeof subject !== "string" || subject === "") {
      throw new Error("subject is required");
    }
    validate({ status, priority });

    const newTask = { id: nextId(), title, subject, status, priority, dueDate };
    tasks = [...tasks, newTask];
    return { ...newTask };
  };

  const getTask = (id) => {
    const task = tasks.find(({ id: taskId }) => taskId === id);
    return task ? { ...task } : null;
  };

  const updateTask = (id, updates = {}) => {
    const existing = tasks.find(({ id: taskId }) => taskId === id);
    if (!existing) {
      throw new Error(`Task ${id} not found`);
    }
    validate(updates);

    // id stays the same even if updates has an id
    const updated = { ...existing, ...updates, id: existing.id };
    tasks = tasks.map((task) => (task.id === id ? updated : task));
    return { ...updated };
  };

  const deleteTask = (id) => {
    const existing = tasks.find(({ id: taskId }) => taskId === id);
    if (!existing) {
      throw new Error(`Task ${id} not found`);
    }
    tasks = tasks.filter((task) => task.id !== id);
    return { ...existing };
  };

  // filter by status/subject/priority, then sort, then limit
  const getAllTasks = ({ status, subject, priority, sortBy, order = "asc", limit } = {}) => {
    if (limit !== undefined && (!Number.isInteger(limit) || limit < 0)) {
      throw new Error("limit must be a non-negative integer");
    }

    const filtered = tasks
      .filter((task) => status === undefined || task.status === status)
      .filter((task) => subject === undefined || task.subject === subject)
      .filter((task) => priority === undefined || task.priority === priority);

    const sorted = sortBy ? sortTasks(filtered, sortBy, order) : filtered;
    const limited = limit === undefined ? sorted : sorted.slice(0, limit);

    return limited.map((task) => ({ ...task }));
  };

  // bonus: all the counts come from reduce
  const getStats = () => {
    const total = tasks.length;

    const { byStatus, byPriority, bySubject } = tasks.reduce(
      (counts, { status, priority, subject }) => ({
        byStatus: { ...counts.byStatus, [status]: (counts.byStatus[status] ?? 0) + 1 },
        byPriority: { ...counts.byPriority, [priority]: (counts.byPriority[priority] ?? 0) + 1 },
        bySubject: { ...counts.bySubject, [subject]: (counts.bySubject[subject] ?? 0) + 1 },
      }),
      { byStatus: {}, byPriority: {}, bySubject: {} }
    );

    const completed = byStatus.completed ?? 0;
    const completionRate = total === 0 ? 0 : Math.round((completed / total) * 100);

    const mostActiveSubject = Object.entries(bySubject).reduce(
      (top, [name, count]) => (count > top.count ? { name, count } : top),
      { name: null, count: 0 }
    ).name;

    return { total, byStatus, byPriority, completionRate, mostActiveSubject };
  };

  return { addTask, getTask, updateTask, deleteTask, getAllTasks, getStats };
};

module.exports = { createDatabase };

// testing
if (require.main === module) {
  const sampleData = require("./sampleData");
  const db = createDatabase(sampleData);
    
  console.log(db.addTask({ title: "Learn Arrays", subject: "JavaScript", priority: "high" }));
  console.log(db.getAllTasks({ status: "pending", sortBy: "priority" }));
  console.log(db.updateTask("task-001", { status: "pending" }));
  console.log(db.getAllTasks({ subject: "React", limit: 1 }));
  console.log(db.deleteTask("task-002"));
  console.log(db.getStats());
  console.log(sampleData.tasks[0].status); // original is not changed
}