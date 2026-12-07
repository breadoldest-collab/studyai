const { createDatabase } = require("../data/database");
const sampleData = require("../data/sampleData");

// one database for the whole service
const db = createDatabase(sampleData);

// the sample student, with the id from the doc's example
const student = { ...sampleData.student, id: "student-001" };

// random delay between 200 and 500 ms
const randomDelay = () => 200 + Math.floor(Math.random() * 301);

// wraps a database operation in a Promise with a simulated delay
const simulate = (operation) =>
  new Promise((resolve, reject) => {
    setTimeout(() => {
      try {
        resolve(operation());
      } catch (error) {
        reject(error);
      }
    }, randomDelay());
  });

// returns the task or throws "Task not found"
const getTaskById = async (id) => {
  if (typeof id !== "string" || id === "") {
    throw new Error("id must be a non-empty string");
  }

  try {
    return await simulate(() => {
      const task = db.getTask(id);
      if (!task) {
        throw new Error("Task not found");
      }
      return task;
    });
  } catch (error) {
    console.error(`getTaskById failed: ${error.message}`);
    throw error;
  }
};

// validates the data, creates the task and returns it
const createTask = async (taskData) => {
  if (typeof taskData !== "object" || taskData === null) {
    throw new Error("taskData must be an object");
  }
  const { title, subject, status, priority } = taskData;
  if (typeof title !== "string" || title.trim() === "") {
    throw new Error("title is required and must be a non-empty string");
  }
  if (typeof subject !== "string" || subject.trim() === "") {
    throw new Error("subject is required and must be a non-empty string");
  }
  if (status !== undefined && !["pending", "in-progress", "completed"].includes(status)) {
    throw new Error("status must be pending, in-progress or completed");
  }
  if (priority !== undefined && !["high", "medium", "low"].includes(priority)) {
    throw new Error("priority must be high, medium or low");
  }

  try {
    return await simulate(() => db.addTask(taskData));
  } catch (error) {
    console.error(`createTask failed: ${error.message}`);
    throw error;
  }
};

// fetches student, tasks and stats at the same time
const getDashboardData = async (studentId) => {
  if (typeof studentId !== "string" || studentId === "") {
    throw new Error("studentId must be a non-empty string");
  }

  try {
    const [studentData, tasks, stats] = await Promise.all([
      simulate(() => {
        if (studentId !== student.id) {
          throw new Error("Student not found");
        }
        return { ...student };
      }),
      simulate(() => db.getAllTasks()),
      simulate(() => db.getStats()),
    ]);
    return { student: studentData, tasks, stats };
  } catch (error) {
    console.error(`getDashboardData failed: ${error.message}`);
    throw error;
  }
};

// bonus: rejects if the promise takes longer than ms
const fetchWithTimeout = async (promise, ms) => {
  if (typeof ms !== "number" || ms <= 0) {
    throw new Error("ms must be a positive number");
  }

  let timer;
  const timeout = new Promise((resolve, reject) => {
    timer = setTimeout(() => reject(new Error(`Timed out after ${ms}ms`)), ms);
  });

  try {
    return await Promise.race([promise, timeout]);
  } finally {
    clearTimeout(timer);
  }
};

module.exports = { getTaskById, createTask, getDashboardData, fetchWithTimeout };

// testing
if (require.main === module) {
  const main = async () => {
    console.log(await getTaskById("task-001"));

    try {
      await getTaskById("task-999");
    } catch (error) {
      console.log("caught:", error.message);
    }

    console.log(await createTask({ title: "Learn Promises", subject: "JavaScript", priority: "high" }));

    try {
      await createTask({ subject: "React" });
    } catch (error) {
      console.log("caught:", error.message);
    }

    const start = Date.now();
    const dashboard = await getDashboardData("student-001");
    console.log(dashboard);
    console.log(`dashboard took ${Date.now() - start}ms`);

    try {
      await fetchWithTimeout(getTaskById("task-001"), 100);
    } catch (error) {
      console.log("caught:", error.message);
    }
  };

  main();
}