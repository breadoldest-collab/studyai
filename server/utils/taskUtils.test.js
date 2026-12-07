const { tasks } = require("../data/sampleData");
const {
  filterTasks,
  sortTasks,
  createTaskIdGenerator,
  taskStats,
  formatTaskForDisplay,
  createTaskLogger,
} = require("./taskUtils");

let failed = 0;

// prints pass or fail for each check
const check = (name, condition) => {
  if (condition) {
    console.log(`pass: ${name}`);
  } else {
    failed++;
    console.log(`FAIL: ${name}`);
  }
};

// true if the function throws an error
const throwsError = (fn) => {
  try {
    fn();
    return false;
  } catch (error) {
    return true;
  }
};

// filterTasks
check("filterTasks high priority", filterTasks(tasks, (t) => t.priority === "high").length === 2);
check("filterTasks no criteria returns all", filterTasks(tasks).length === 5);
check("filterTasks bad criteria", throwsError(() => filterTasks(tasks, "high")));
check("filterTasks bad tasks", throwsError(() => filterTasks("abc", () => true)));

// sortTasks
check("sort title asc", sortTasks(tasks, "title", "asc")[0].id === 4);
check("sort title desc", sortTasks(tasks, "title", "desc")[0].id === 1);
check("sort dueDate desc", sortTasks(tasks, "dueDate", "desc")[0].id === 4);
check("sort priority desc", sortTasks(tasks, "priority", "desc")[0].priority === "high");
check("sort keeps original order", tasks[0].id === 1 && tasks[4].id === 5);
check("sort bad key", throwsError(() => sortTasks(tasks, "status", "asc")));
check("sort bad order", throwsError(() => sortTasks(tasks, "title", "up")));

// createTaskIdGenerator
const generateId = createTaskIdGenerator();
check("first id", generateId() === "task-001");
check("second id", generateId() === "task-002");
const otherGenerator = createTaskIdGenerator();
check("new generator starts again", otherGenerator() === "task-001");

// taskStats
const stats = taskStats(tasks);
check("stats pending", stats.byStatus.pending === 2);
check("stats completed", stats.byStatus.completed === 2);
check("stats in-progress", stats.byStatus["in-progress"] === 1);
check("stats high priority", stats.byPriority.high === 2);
check("stats empty array", Object.keys(taskStats([]).byStatus).length === 0);
check("stats bad input", throwsError(() => taskStats(null)));

// formatTaskForDisplay
check("format has title", formatTaskForDisplay(tasks[0]).includes("Make player stats object"));
check("format bad task", throwsError(() => formatTaskForDisplay(null)));
check("format bad date", throwsError(() => formatTaskForDisplay({ id: 1, title: "x", dueDate: "abc" })));

// createTaskLogger
const logger = createTaskLogger();
logger.log("added", tasks[0]);
logger.log("deleted", tasks[1]);
check("logger keeps 2 entries", logger.getHistory().length === 2);
check("logger action saved", logger.getHistory()[0].action === "added");
check("logger has timestamp", logger.getHistory()[0].time instanceof Date);
logger.getHistory().push("junk");
check("logger history is protected", logger.getHistory().length === 2);
check("logger bad action", throwsError(() => logger.log("")));

if (failed > 0) {
  console.log(`${failed} test(s) failed`);
} else {
  console.log("all tests passed");
}