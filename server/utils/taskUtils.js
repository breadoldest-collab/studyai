    // used to sort priority (bigger number = higher priority)
const priorityValue = { high: 3, medium: 2, low: 1 };

// keeps only the tasks that pass the function given as criteria
const filterTasks = (tasks = [], criteria = () => true) => {
  if (!Array.isArray(tasks)) {
    throw new Error("tasks must be an array");
  }
  if (typeof criteria !== "function") {
    throw new Error("criteria must be a function");
  }
  return tasks.filter(criteria);
};

// sorts by priority, dueDate or title, asc or desc
const sortTasks = (tasks = [], key = "dueDate", order = "asc") => {
  if (!Array.isArray(tasks)) {
    throw new Error("tasks must be an array");
  }
  if (key !== "priority" && key !== "dueDate" && key !== "title") {
    throw new Error("key must be priority, dueDate or title");
  }
  if (order !== "asc" && order !== "desc") {
    throw new Error("order must be asc or desc");
  }

  // copy so the original array is not changed
  const sorted = tasks.slice();

  sorted.sort((a, b) => {
    let result;
    if (key === "priority") {
      result = priorityValue[a.priority] - priorityValue[b.priority];
    } else if (key === "dueDate") {
      result = new Date(a.dueDate) - new Date(b.dueDate);
    } else {
      result = a.title.localeCompare(b.title);
    }

    if (order === "desc") {
      return -result;
    }
    return result;
  });

  return sorted;
};

// closure: count is private, only the returned function can change it
const createTaskIdGenerator = () => {
  let count = 0;
  return () => {
    count++;
    if (count < 10) {
      return `task-00${count}`;
    }
    if (count < 100) {
      return `task-0${count}`;
    }
    return `task-${count}`;
  };
};

// counts tasks by status and by priority
const taskStats = (tasks = []) => {
  if (!Array.isArray(tasks)) {
    throw new Error("tasks must be an array");
  }

  const stats = { byStatus: {}, byPriority: {} };

  for (const task of tasks) {
    if (stats.byStatus[task.status] === undefined) {
      stats.byStatus[task.status] = 0;
    }
    stats.byStatus[task.status]++;

    if (stats.byPriority[task.priority] === undefined) {
      stats.byPriority[task.priority] = 0;
    }
    stats.byPriority[task.priority]++;
  }

  return stats;
};

// returns one line of text for a task
const formatTaskForDisplay = (task) => {
  if (typeof task !== "object" || task === null) {
    throw new Error("task must be an object");
  }
  const due = new Date(task.dueDate);
  if (Number.isNaN(due.getTime())) {
    throw new Error("task has an invalid dueDate");
  }
  return `${task.id} | ${task.title} | ${task.subject} | ${task.status} | ${task.priority} | due ${due.toDateString()}`;
};

// bonus: closure keeps the history private, with a timestamp on each entry
const createTaskLogger = () => {
  const history = [];
  return {
    log: (action, task = null) => {
      if (typeof action !== "string" || action === "") {
        throw new Error("action must be a non-empty string");
      }
      history.push({ action, task, time: new Date() });
    },
    getHistory: () => history.slice(),
  };
};

module.exports = {
  filterTasks,
  sortTasks,
  createTaskIdGenerator,
  taskStats,
  formatTaskForDisplay,
  createTaskLogger,
};