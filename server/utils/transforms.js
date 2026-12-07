// turns a date into yyyy-mm-dd, or null if there is no date
const formatDate = (date) => (date ? new Date(date).toISOString().slice(0, 10) : null);

// shapes one task for an API response
const formatTaskForResponse = ({ id, title, subject, status, priority, dueDate = null }) => ({
  id,
  title: title?.trim(),
  subject,
  status,
  priority,
  dueDate: formatDate(dueDate),
  isOverdue: dueDate !== null && status !== "completed" && new Date(dueDate) < new Date(),
});

// shapes a list of tasks
const formatTasksForResponse = (tasks = []) => {
  if (!Array.isArray(tasks)) {
    throw new Error("tasks must be an array");
  }
  return tasks.map(formatTaskForResponse);
};

// groups tasks by subject, uses reduce and spread
const groupTasksBySubject = (tasks = []) => {
  if (!Array.isArray(tasks)) {
    throw new Error("tasks must be an array");
  }
  return tasks.reduce(
    (groups, task) => ({
      ...groups,
      [task.subject]: [...(groups[task.subject] ?? []), task],
    }),
    {}
  );
};

// shapes a student for an API response
const formatStudentForResponse = ({ id, name, email, enrolledSubjects = [] } = {}) => ({
  id,
  name,
  email: email?.toLowerCase() ?? "",
  subjects: enrolledSubjects,
  subjectCount: enrolledSubjects.length,
});

// full list response with a count
const buildTaskListResponse = (tasks = []) => ({
  count: tasks.length,
  tasks: formatTasksForResponse(tasks),
});

module.exports = {
  formatTaskForResponse,
  formatTasksForResponse,
  groupTasksBySubject,
  formatStudentForResponse,
  buildTaskListResponse,
};