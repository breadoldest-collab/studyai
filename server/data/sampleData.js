                   
const student = {
  id: 1,
  name: "Dhanush",
  email: "dhanush@gmail.com",                                  //data of the student
  enrolledSubjects: ["JavaScript", "React", "Node.js"],
  createdAt: new Date("2026-03-03"),
};

const tasks = [
  { id: 1, title: "Make player stats object", subject: "JavaScript", status: "completed", priority: "high", dueDate: new Date("2026-12-01") },
  { id: 2, title: "Goals per match calculator", subject: "JavaScript", status: "completed", priority: "medium", dueDate: new Date("2026-12-03") },
  { id: 3, title: "Live scoreboard component", subject: "React", status: "in-progress", priority: "high", dueDate: new Date("2026-12-20") },
  { id: 4, title: "Express API for league table", subject: "Node.js", status: "pending", priority: "medium", dueDate: new Date("2026-12-25") },  
  { id: 5, title: "Learn hooks for fixture tracker", subject: "React", status: "pending", priority: "low", dueDate: new Date("2026-12-02") },
];
// the above is the data and the list of tasksand their due date




function getTasksByStatus(tasks, status) {
  return tasks.filter((task) => task.status === status);  //return the task matching the status
}

function getStudentSummary(student, tasks) {
  const pending = getTasksByStatus(tasks, "pending").length;
  const completed = getTasksByStatus(tasks, "completed").length;
  const inProgress = getTasksByStatus(tasks, "in-progress").length;   

  let summary = `Student: ${student.name} (${student.email})\n`;
  summary += `Enrolled in: ${student.enrolledSubjects.join(", ")}\n`;
  summary += `Total Tasks: ${tasks.length} | Pending: ${pending} | Completed: ${completed} | In-Progress: ${inProgress}`;
  return summary;  //this return the summary by appending each of it to previous one
}

function getOverdueTasks(tasks) {
  const today = new Date();
  return tasks.filter((task) => task.dueDate < today);       // returns the tasks whose due date has alr passed
}

module.exports = { student, tasks, getTasksByStatus, getStudentSummary, getOverdueTasks };

if (require.main === module) {
  console.log(getStudentSummary(student, tasks));
  console.log(getTasksByStatus(tasks, "pending"));
  console.log(getOverdueTasks(tasks));
}