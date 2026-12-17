// REQUIREMENT: Part A — useState (interactive tools keep changing values in React state).
// REQUIREMENT: Part A — Lists (tool choices and task/result collections render from arrays with keys).
// REQUIREMENT: Part B — Forms (labels and live feedback support the tool inputs).
// REQUIREMENT: Part A — Props (ToolCard receives href, icon, title, and description from its parent).
{/* Ayesha task start */}
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { getUserItem, setUserItem } from "../utils/userStorage";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

// Part A - React: reusable content-card component keeps the Tools cards consistent.
function ToolCard({ href, icon, title, description }) {
  // Transition: .content-card in src/styles/sample.css smoothly lifts the tool card and changes its shadow on hover.
  return (
    <a href={href} className="content-card rounded-3xl p-7 block">
      <div className="text-3xl" aria-hidden="true">{icon}</div>
      <h2 className="display-font mt-3 text-xl font-bold">{title}</h2>
      <p className="mt-2 text-sm muted-text">{description}</p>
    </a>
  );
}

// Part A - React: each tool uses controlled state and a function component.
// Part B - Usability: fields have labels, validation, feedback and responsive layouts.
export default function Tools() {
  const location = useLocation();
  const { user } = useAuth();
  const [storageUser, setStorageUser] = useState(user?.email || "");

  // GPA Calculator state
  const [courseName, setCourseName] = useState("");
  const [credits, setCredits] = useState("");
  const [gradePoints, setGradePoints] = useState("");
  const [courses, setCourses] = useState(() => {
    const savedCourses = getUserItem("ul_gpa_courses", []);
    return Array.isArray(savedCourses) ? savedCourses : [];
  });
  const [gpaCalculated, setGpaCalculated] = useState(false);
  const [gpaMessage, setGpaMessage] = useState("");
  const [gpaErrors, setGpaErrors] = useState({});
  const [gpaSubmitting, setGpaSubmitting] = useState(false);

  // Quick Task List state
  const [taskText, setTaskText] = useState("");
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editingTaskText, setEditingTaskText] = useState("");
  // Quick tasks are stored in MongoDB, not localStorage.
  const [tasks, setTasks] = useState([]);
  const [taskFilter, setTaskFilter] = useState("all");
  const [taskMessage, setTaskMessage] = useState("");
  const [taskError, setTaskError] = useState("");
  const [taskSubmitting, setTaskSubmitting] = useState(false);
  const [editTaskError, setEditTaskError] = useState("");

  // Typing Test state
  const typingOptions = [
    {
      id: "one-line",
      label: "One line",
      goal: 30,
      text: "Small steps every day lead to big progress."
    },
    {
      id: "few-lines",
      label: "2–3 lines",
      goal: 60,
      text: "Learning takes patience and practice.\nA little effort every day builds confidence.\nKeep going and celebrate your progress."
    },
    {
      id: "paragraph",
      label: "Paragraph",
      goal: 120,
      text: "Good study habits make learning easier. Start with one small task, give it your full attention, and take a short break when you finish. Regular practice helps you understand difficult topics, remember important ideas, and feel more confident in your studies."
    },
    // Part A - React: extra text choices are displayed from this options array using map().
    // Part B - Usability: longer passages let users practise at different typing levels.
    {
      id: "long-paragraph",
      label: "Long paragraph",
      goal: 180,
      text: "Time management is an important skill for every student. Make a simple plan before starting your work, decide which task is most important, and give yourself enough time to complete it. Avoid trying to do everything at once. Focus on one activity, take short breaks, and review what you have learned. Small improvements in your daily routine can make studying more organised and less stressful."
    },
    {
      id: "two-paragraphs",
      label: "2 paragraphs",
      goal: 240,
      text: "Technology has changed the way students learn and share information. Online lessons, digital libraries, and educational websites make it easier to explore new subjects. Students can review difficult topics, practise useful skills, and learn at a comfortable pace.\n\nHowever, technology works best when it is used wisely. It is important to check information, avoid distractions, and take regular breaks from screens. A balanced study routine combines digital resources with discussion, reading, and practical activities."
    },
    {
      id: "extended-passage",
      label: "Extended passage",
      goal: 300,
      text: "Learning something new is a process that takes time, attention, and regular practice. At first, a topic may seem difficult because it contains unfamiliar words or ideas. Instead of feeling discouraged, divide the topic into smaller parts and understand each part step by step. Write short notes, ask questions, and try simple examples to check your understanding.\n\nWorking with other students can also make learning more effective. You can explain an idea to a classmate, listen to a different point of view, and discover where you need more practice. Remember that progress does not always happen quickly. Stay consistent, be patient with yourself, and appreciate the effort you make each day. These habits can help you become a more confident and independent learner."
    }
  ];

  const [typingOption, setTypingOption] = useState("one-line");
  const [typedText, setTypedText] = useState("");
  const [typingStartedAt, setTypingStartedAt] = useState(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [typingComplete, setTypingComplete] = useState(false);
  const [typingResults, setTypingResults] = useState(() => {
    const savedResults = getUserItem("ul_typing_results", []);
    return Array.isArray(savedResults) ? savedResults : [];
  });

  const selectedTypingOption = typingOptions.find(option => option.id === typingOption);
  const completedWords = selectedTypingOption.text.trim().split(/\s+/).length;
  const typingWpm = elapsedSeconds > 0
    ? Math.round(completedWords / (elapsedSeconds / 60))
    : 0;

  // Load private data again when a different student signs in.
  useEffect(() => {
    const savedCourses = getUserItem("ul_gpa_courses", []);
    const savedTypingResults = getUserItem("ul_typing_results", []);

    setCourses(Array.isArray(savedCourses) ? savedCourses : []);

    // Load the most recently saved GPA record from MongoDB for this account.
    if (user?.email) {
      api.get("/gpa-records").then(response => {
        const latest = response.data[0];

        if (latest?.courses?.length) {
          setCourses(latest.courses.map((course, index) => ({
            id: `${latest._id}-${index}`,
            name: course.courseName,
            credits: course.creditHours,
            gradePoints: course.gradePoints
          })));
        }
      }).catch(error => {
        // Keep locally saved courses available and explain the API failure.
        setGpaMessage(error.message || "Could not load saved GPA records.");
      });
    }

    // Fetch this student's tasks from the protected MongoDB API.
    setTasks([]);

    if (user?.email) {
      let cancelled = false;

      api.get("/quick-tasks")
        .then(response => {
          if (cancelled) return;

          const records = Array.isArray(response.data) ? response.data : [];

          setTasks(records.map(task => ({
            id: task._id,
            text: task.title,
            done: task.status === "Completed"
          })));
        })
        .catch(error => {
          if (!cancelled) {
            setTaskError(error.message || "Could not load your tasks.");
          }
        });

      setTypingResults(Array.isArray(savedTypingResults) ? savedTypingResults : []);
      setStorageUser(user.email);

      return () => {
        cancelled = true;
      };
    }

    setTypingResults(Array.isArray(savedTypingResults) ? savedTypingResults : []);
    setStorageUser("");
  }, [user?.email]);

  // Save these tools under the current student's account only.
  useEffect(() => {
    if (!user?.email || storageUser !== user.email) return;

    setUserItem("ul_gpa_courses", courses);
    setUserItem("ul_typing_results", typingResults);
  }, [courses, tasks, typingResults, storageUser, user?.email]);

  // Part A - React: useEffect updates the live typing timer and cleans it up when stopped.
  useEffect(() => {
    if (typingStartedAt === null || typingComplete) return undefined;

    const timerId = window.setInterval(() => {
      setElapsedSeconds(Math.floor((Date.now() - typingStartedAt) / 1000));
    }, 1000);

    return () => window.clearInterval(timerId);
  }, [typingStartedAt, typingComplete]);

  // Reset the typing test when the user opens the tool again.
  useEffect(() => {
    if (location.pathname === "/typing-speed-test") {
      setTypedText("");
      setTypingStartedAt(null);
      setElapsedSeconds(0);
      setTypingComplete(false);
    }
  }, [location.pathname]);

  // REQUIREMENT: Part B — GPA form shows field-specific errors and disables repeat submission while saving.
  function addCourse(event) {
    event.preventDefault();
    if (gpaSubmitting) return;

    const cleanName = courseName.trim();
    const creditValue = Number(credits);
    const pointValue = Number(gradePoints);
    const nextErrors = {};

    if (!cleanName) nextErrors.courseName = "Enter a course name.";

    if (
      credits === "" ||
      !Number.isInteger(creditValue) ||
      creditValue < 1 ||
      creditValue > 10
    ) {
      nextErrors.credits = "Enter a whole number of credit hours from 1 to 10.";
    }

    if (gradePoints === "" || pointValue < 0 || pointValue > 4) {
      nextErrors.gradePoints = "Enter grade points from 0 to 4.";
    }

    setGpaErrors(nextErrors);

    if (Object.keys(nextErrors).length) {
      setGpaMessage("Please correct the highlighted fields.");
      return;
    }

    setGpaSubmitting(true);
    window.setTimeout(() => setGpaSubmitting(false), 350);

    setCourses([...courses, {
      id: Date.now() + Math.random(),
      name: cleanName,
      credits: creditValue,
      gradePoints: pointValue
    }]);

    setCourseName("");
    setCredits("");
    setGradePoints("");
    setGpaErrors({});
    setGpaCalculated(false);
    setGpaMessage("Course added successfully.");
  }

  function removeCourse(courseId) {
    if (!window.confirm("Are you sure you want to remove this course?")) return;

    setCourses(courses.filter(course => course.id !== courseId));
    setGpaCalculated(false);
    setGpaMessage("Course removed.");
  }

  const totalCredits = courses.reduce((total, course) => total + course.credits, 0);
  const weightedPoints = courses.reduce(
    (total, course) => total + course.credits * course.gradePoints,
    0
  );

  // GPA is calculated on a 4.00 scale using credit-hour weighted grade points.
  const calculatedGpa = totalCredits > 0
    ? (weightedPoints / totalCredits).toFixed(2)
    : "0.00";

  // Show an encouraging message that matches the student's calculated GPA.
  function getGpaMessage(gpa) {
    const score = Number(gpa);

    if (score < 2.0) return "Every step counts. Keep practising and you can improve your GPA!";
    if (score < 2.5) return "You are making progress. Keep working steadily — you can do even better!";
    if (score < 3.0) return "Good effort! Stay consistent and keep building your progress.";
    if (score < 3.5) return "Great work! Your hard work is showing. Keep it up!";

    return "Excellent work! Keep learning and maintaining this great progress!";
  }

  // REQUIREMENT: Part B — Quick Task form validates its input and provides success/error feedback.
  async function addTask(event) {
    event.preventDefault();
    if (taskSubmitting) return;

    const cleanTask = taskText.trim();

    if (cleanTask.length < 2) {
      setTaskError("Enter a task with at least 2 characters.");
      return;
    }

    if (!user?.email) {
      setTaskError("Please log in first to save your tasks.");
      return;
    }

    setTaskError("");
    setTaskSubmitting(true);

    try {
      const response = await api.post("/quick-tasks", { title: cleanTask });
      const savedTask = response.data;

      setTasks(previous => [...previous, {
        id: savedTask._id,
        text: savedTask.title,
        done: savedTask.status === "Completed"
      }]);

      setTaskText("");
      setTaskMessage(`${response.status}: Task added successfully.`);
    } catch (error) {
      setTaskError(error.message || "Could not save your task.");
    } finally {
      setTaskSubmitting(false);
    }
  }

  async function deleteTask(taskId) {
    if (!window.confirm("Are you sure you want to delete this task?")) return;

    try {
      const response = await api.delete(`/quick-tasks/${taskId}`);
      setTasks(previous => previous.filter(task => task.id !== taskId));
      setTaskMessage(`${response.status}: Task deleted.`);
      setTaskError("");
    } catch (error) {
      setTaskError(error.message || "Could not delete your task.");
    }
  }

  // Put the selected task into edit mode.
  function editTask(task) {
    setEditingTaskId(task.id);
    setEditingTaskText(task.text);
    setEditTaskError("");
    setTaskMessage("");
  }

  // Save the updated task text to MongoDB.
  async function saveTask(taskId) {
    const cleanText = editingTaskText.trim();

    if (cleanText.length < 2) {
      setEditTaskError("Task must contain at least 2 characters.");
      return;
    }

    try {
      const response = await api.put(`/quick-tasks/${taskId}`, {
        title: cleanText
      });

      const updatedTask = response.data;

      setTasks(previous => previous.map(task =>
        task.id === taskId
          ? { ...task, text: updatedTask.title }
          : task
      ));

      setEditingTaskId(null);
      setEditingTaskText("");
      setEditTaskError("");
      setTaskMessage(`${response.status}: Task updated successfully.`);
    } catch (error) {
      setEditTaskError(error.message || "Could not update your task.");
    }
  }

  function cancelTaskEdit() {
    setEditingTaskId(null);
    setEditingTaskText("");
    setEditTaskError("");
  }

  const visibleTasks = tasks.filter(task => {
    if (taskFilter === "pending") return !task.done;
    if (taskFilter === "done") return task.done;
    return true;
  });

  const pendingCount = tasks.filter(task => !task.done).length;
  const doneCount = tasks.filter(task => task.done).length;

  function changeTypingOption(event) {
    setTypingOption(event.target.value);
    setTypedText("");
    setTypingStartedAt(null);
    setElapsedSeconds(0);
    setTypingComplete(false);
  }

  function updateTypedText(event) {
    const value = event.target.value;
    if (typingComplete) return;

    // Start the timer on the first typed character.
    const startTime = typingStartedAt === null && value.length > 0
      ? Date.now()
      : typingStartedAt;

    if (typingStartedAt === null && value.length > 0) {
      setTypingStartedAt(startTime);
    }

    if (value.length === 0) {
      setTypingStartedAt(null);
      setElapsedSeconds(0);
    }

    setTypedText(value);

    // Ignore different spaces and line breaks, but require all text and punctuation.
    const cleanTypedText = value.trim().replace(/\s+/g, " ");
    const cleanRequiredText = selectedTypingOption.text.trim().replace(/\s+/g, " ");

    // Stop and save the result immediately when the complete passage is typed.
    if (cleanTypedText === cleanRequiredText) {
      const finalSeconds = Math.max(
        1,
        Math.floor((Date.now() - startTime) / 1000)
      );

      setElapsedSeconds(finalSeconds);
      setTypingComplete(true);

      // Keep this student's typing result private in their own browser account.
      const result = {
        id: Date.now(),
        wpm: Math.round(completedWords / (finalSeconds / 60)),
        seconds: finalSeconds,
        goalAchieved: finalSeconds <= selectedTypingOption.goal,
        date: new Date().toLocaleDateString()
      };

      setTypingResults(previous => [...previous, result].slice(-10));
    }
  }

  function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
  }

  return (
    <>
      {/* Part A - React: the cards are rendered from a reusable component with props. */}
      {/* Part B - Usability: same content-card size, spacing and visual style as the Features page. */}
      <section className="page" id="p-tools">
        <div className="mx-auto max-w-6xl px-6 pt-14">
          <h1 className="display-font text-4xl font-extrabold md:text-6xl">
            Student <span className="gradient-text">Tools</span>
          </h1>

          <p className="mt-5 max-w-xl text-lg muted-text">
            Useful tools for everyday study, all in one place. They work right in your browser.
          </p>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <ToolCard href="#/gpa-calculator" icon="🎓" title="GPA Calculator" description="Calculate your semester GPA using course credits and grade points." />
            <ToolCard href="#/quick-task-list" icon="✅" title="Quick Task List" description="Add simple tasks and mark them complete." />
            <ToolCard href="#/study" icon="⏱️" title="Study Timer & Planner" description="Pomodoro timer, exam countdown and daily schedule." />
            <ToolCard href="#/dark-mode" icon="🌗" title="Dark Mode" description="Choose a comfortable light or dark appearance." />
            <ToolCard href="#/typing-speed-test" icon="⌨️" title="Typing Speed Test" description="Choose a text length and test your typing speed." />

            <div className="content-card rounded-3xl p-7">
              <div className="text-3xl" aria-hidden="true">🌱</div>
              <h2 className="display-font mt-3 text-xl font-bold">
                Habit Tracker <span className="coming-soon">Coming Soon</span>
              </h2>
              <p className="mt-2 text-sm muted-text">Build a consistent daily study routine.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Ayesha task end */}
      {/* Rubab task start */}
      {/* Part A - React: controlled course form and course list use useState. */}
      {/* Part B - Usability: labels, validation feedback, empty state and delete confirmation. */}
      <section className="page" id="p-gpa-calculator">
        <div className="mx-auto max-w-5xl px-6 pt-14 pb-12">
          <a href="#/tools" target="_blank" rel="noopener noreferrer" className="underline text-sm">
            ← Back to Tools
          </a>

          <h1 className="display-font mt-5 text-4xl font-extrabold">
            GPA <span className="gradient-text">Calculator</span>
          </h1>

          <p className="mt-3 muted-text">Add your courses and calculate your semester GPA.</p>

          <div className="content-card mt-7 rounded-3xl p-6 sm:p-8">
            <h2 className="display-font text-xl font-bold">📚 Add your courses</h2>

            <form
              id="gpa-form"
              onSubmit={addCourse}
              noValidate
              className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3"
            >
              <label className="text-sm font-semibold">
                Course name
                <input
                  className="form-field mt-2"
                  value={courseName}
                  onChange={event => {
                    setCourseName(event.target.value);
                    setGpaErrors(old => ({ ...old, courseName: "" }));
                  }}
                  placeholder="e.g. DSA"
                  maxLength="40"
                  required
                  aria-invalid={Boolean(gpaErrors.courseName)}
                  aria-describedby={gpaErrors.courseName ? "gpa-course-error" : undefined}
                />
                {gpaErrors.courseName && (
                  <span id="gpa-course-error" className="mt-1 block text-xs text-rose-600" role="alert">
                    {gpaErrors.courseName}
                  </span>
                )}
              </label>

              <label className="text-sm font-semibold">
                Credit hours
                <input
                  className="form-field mt-2"
                  type="number"
                  min="1"
                  max="10"
                  step="1"
                  value={credits}
                  onChange={event => {
                    setCredits(event.target.value);
                    setGpaErrors(old => ({ ...old, credits: "" }));
                  }}
                  placeholder="e.g. 3"
                  required
                  aria-invalid={Boolean(gpaErrors.credits)}
                  aria-describedby={gpaErrors.credits ? "gpa-credits-error" : undefined}
                />
                {gpaErrors.credits && (
                  <span id="gpa-credits-error" className="mt-1 block text-xs text-rose-600" role="alert">
                    {gpaErrors.credits}
                  </span>
                )}
              </label>

              <label className="text-sm font-semibold">
                Grade points
                <input
                  className="form-field mt-2"
                  type="number"
                  min="0"
                  max="4"
                  step="0.01"
                  value={gradePoints}
                  onChange={event => {
                    setGradePoints(event.target.value);
                    setGpaErrors(old => ({ ...old, gradePoints: "" }));
                  }}
                  placeholder="e.g. 3.7"
                  required
                  aria-invalid={Boolean(gpaErrors.gradePoints)}
                  aria-describedby={gpaErrors.gradePoints ? "gpa-points-error" : undefined}
                />
                {gpaErrors.gradePoints && (
                  <span id="gpa-points-error" className="mt-1 block text-xs text-rose-600" role="alert">
                    {gpaErrors.gradePoints}
                  </span>
                )}
              </label>

              <div className="sm:col-span-3">
                <button
                  type="submit"
                  disabled={gpaSubmitting}
                  className="button gradient-background px-5 py-3 text-white disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {gpaSubmitting ? "Adding..." : "+ Add Course"}
                </button>
              </div>
            </form>

            {gpaMessage && (
              <p className="mt-3 text-sm muted-text" role="status">{gpaMessage}</p>
            )}
          </div>

          <div className="content-card mt-6 rounded-3xl p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="display-font text-xl font-bold">Your course list</h2>
              <span className="coming-soon">
                {courses.length} {courses.length === 1 ? "Course" : "Courses"}
              </span>
            </div>

            {courses.length === 0 ? (
              <p className="mt-5 rounded-2xl bg-black/5 p-5 text-sm muted-text">
                No courses added yet. Add your first course above.
              </p>
            ) : (
              <div className="mt-5 space-y-3">
                {courses.map(course => (
                  <div key={course.id} className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
                    <div className="min-w-0">
                      <p className="font-semibold">{course.name}</p>
                      <p className="mt-1 text-xs muted-text">
                        {course.credits} credit hours · {course.gradePoints.toFixed(2)} grade points
                      </p>
                    </div>
                    <button
                      type="button"
                      className="text-sm underline"
                      onClick={() => removeCourse(course.id)}
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}

            <button
              type="button"
              className="button gradient-background mt-6 px-6 py-3 text-white disabled:cursor-not-allowed disabled:opacity-50"
              onClick={() => {
                if (!courses.length) {
                  setGpaCalculated(false);
                  setGpaMessage("Please add at least one course first.");
                  return;
                }

                api.post("/gpa-records", {
                  semester: "Current semester",
                  courses: courses.map(course => ({
                    courseName: course.name,
                    creditHours: course.credits,
                    gradePoints: course.gradePoints
                  })),
                  gpa: Number(calculatedGpa)
                }).then(response => {
                  setGpaCalculated(true);
                  setGpaMessage(`${response.status}: Your GPA has been calculated and saved.`);
                }).catch(error => {
                  setGpaCalculated(true);
                  setGpaMessage(error.message || "GPA calculated, but could not be saved.");
                });
              }}
              disabled={courses.length === 0}
            >
              Calculate GPA
            </button>
          </div>

          {gpaCalculated && courses.length > 0 && (
            <div className="content-card mt-6 overflow-hidden rounded-3xl p-6 sm:p-8">
              <div
                className="rounded-2xl p-6 text-center text-white"
                style={{ background: "var(--grad)" }}
              >
                <p className="text-sm font-semibold text-white/85">
                  Your Semester GPA (out of 4.00)
                </p>
                <p className="display-font mt-2 text-5xl font-extrabold">{calculatedGpa}</p>
                <p className="mt-2 text-sm text-white/85">{getGpaMessage(calculatedGpa)}</p>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="glass-card rounded-2xl p-4 text-center">
                  <p className="text-xs muted-text">Total Courses</p>
                  <p className="display-font mt-1 text-2xl font-bold">{courses.length}</p>
                </div>
                <div className="glass-card rounded-2xl p-4 text-center">
                  <p className="text-xs muted-text">Credit Hours</p>
                  <p className="display-font mt-1 text-2xl font-bold">{totalCredits}</p>
                </div>
              </div>

              <h3 className="display-font mt-6 text-lg font-bold">Course breakdown</h3>

              <div className="mt-3 space-y-2">
                {courses.map(course => (
                  <div
                    key={course.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3"
                    style={{ borderColor: "var(--border)" }}
                  >
                    <span className="font-semibold">{course.name}</span>
                    <span className="text-sm muted-text">
                      {course.credits} credits · {course.gradePoints.toFixed(2)} points
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Part A - React: tasks, filters and form values are controlled with useState. */}
      {/* Part B - Usability: All/Pending/Done filters, empty states and delete confirmation. */}
      <section className="page" id="p-quick-task-list">
        <div className="mx-auto max-w-5xl px-6 pt-14 pb-12">
          <a href="#/tools" target="_blank" rel="noopener noreferrer" className="underline text-sm">
            ← Back to Tools
          </a>

          <h1 className="display-font mt-5 text-4xl font-extrabold">
            Quick Task <span className="gradient-text">List</span>
          </h1>

          <p className="mt-3 muted-text">Keep track of the things you need to do.</p>

          <div className="content-card mt-7 rounded-3xl p-6 sm:p-8">
            <form
              id="quick-task-form"
              onSubmit={addTask}
              noValidate
              className="flex flex-col gap-3 sm:flex-row"
            >
              <label className="sr-only" htmlFor="quick-task-input">New task</label>

              <input
                id="quick-task-input"
                className="form-field min-w-0 flex-1"
                value={taskText}
                onChange={event => {
                  setTaskText(event.target.value);
                  setTaskError("");
                }}
                placeholder="Write a task..."
                maxLength="100"
                required
                aria-invalid={Boolean(taskError)}
                aria-describedby={taskError ? "quick-task-error" : undefined}
              />

              <button
                type="submit"
                className="button gradient-background px-6 py-3 text-white disabled:cursor-not-allowed disabled:opacity-60"
                disabled={!taskText.trim() || taskSubmitting}
              >
                {taskSubmitting ? "Adding..." : "+ Add Task"}
              </button>
            </form>

            {taskError && (
              <p id="quick-task-error" className="mt-2 text-xs text-rose-600" role="alert">
                {taskError}
              </p>
            )}

            {taskMessage && (
              <p className="mt-3 text-sm muted-text" role="status">{taskMessage}</p>
            )}

            <div className="mt-6 grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setTaskFilter("all")}
                className={`rounded-xl border px-2 py-3 text-sm font-semibold ${taskFilter === "all" ? "gradient-background text-white" : "glass-card"}`}
                style={{ borderColor: "var(--border)" }}
              >
                All ({tasks.length})
              </button>

              <button
                type="button"
                onClick={() => setTaskFilter("pending")}
                className={`rounded-xl border px-2 py-3 text-sm font-semibold ${taskFilter === "pending" ? "gradient-background text-white" : "glass-card"}`}
                style={{ borderColor: "var(--border)" }}
              >
                Pending ({pendingCount})
              </button>

              <button
                type="button"
                onClick={() => setTaskFilter("done")}
                className={`rounded-xl border px-2 py-3 text-sm font-semibold ${taskFilter === "done" ? "gradient-background text-white" : "glass-card"}`}
                style={{ borderColor: "var(--border)" }}
              >
                Done ({doneCount})
              </button>
            </div>

            {visibleTasks.length === 0 ? (
              <p className="mt-5 rounded-2xl bg-black/5 p-5 text-center text-sm muted-text">
                {taskFilter === "all" ? "No tasks yet. Add your first task." : `No ${taskFilter} tasks.`}
              </p>
            ) : (
              <ul className="mt-5 space-y-3">
                {visibleTasks.map(task => (
                  <li
                    key={task.id}
                    className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4"
                  >
                    {editingTaskId === task.id ? (
                      <div className="flex min-w-0 flex-1 flex-wrap gap-2">
                        <label className="sr-only" htmlFor={`edit-task-${task.id}`}>
                          Edit task
                        </label>

                        <input
                          id={`edit-task-${task.id}`}
                          className="form-field min-w-0 flex-1"
                          value={editingTaskText}
                          onChange={event => {
                            setEditingTaskText(event.target.value);
                            setEditTaskError("");
                          }}
                          maxLength="100"
                          autoFocus
                          aria-invalid={Boolean(editTaskError)}
                          aria-describedby={editTaskError ? `edit-task-error-${task.id}` : undefined}
                        />

                        {editTaskError && (
                          <p
                            id={`edit-task-error-${task.id}`}
                            className="w-full text-xs text-rose-600"
                            role="alert"
                          >
                            {editTaskError}
                          </p>
                        )}

                        <button
                          type="button"
                          className="button gradient-background px-4 py-2 text-white disabled:cursor-not-allowed disabled:opacity-60"
                          onClick={() => saveTask(task.id)}
                          disabled={!editingTaskText.trim()}
                        >
                          Save
                        </button>

                        <button
                          type="button"
                          className="button glass-card px-4 py-2"
                          onClick={cancelTaskEdit}
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <>
                        <label className="flex min-w-0 flex-1 items-center gap-3">
                          <input
                            type="checkbox"
                            checked={task.done}
                            onChange={async () => {
                              const nextDone = !task.done;

                              try {
                                await api.put(`/quick-tasks/${task.id}`, {
                                  status: nextDone ? "Completed" : "Pending"
                                });

                                setTasks(previous => previous.map(item =>
                                  item.id === task.id
                                    ? { ...item, done: nextDone }
                                    : item
                                ));

                                setTaskError("");
                              } catch (error) {
                                setTaskError(error.message || "Could not update task status.");
                              }
                            }}
                          />

                          <span className={`break-words text-sm ${task.done ? "line-through muted-text" : ""}`}>
                            {task.text}
                          </span>
                        </label>

                        <div className="flex gap-3">
                          <button
                            type="button"
                            className="text-sm underline"
                            onClick={() => editTask(task)}
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            className="text-sm underline"
                            onClick={() => deleteTask(task.id)}
                          >
                            Delete
                          </button>
                        </div>
                      </>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>

      {/* Theme appearance controls. */}
      <section className="page" id="p-dark-mode">
        <div className="mx-auto max-w-5xl px-6 pt-14 pb-12">
          <a href="#/tools" target="_blank" rel="noopener noreferrer" className="underline text-sm">
            ← Back to Tools
          </a>

          <h1 className="display-font mt-5 text-4xl font-extrabold">
            Dark <span className="gradient-text">Mode</span>
          </h1>

          <div className="content-card mt-8 rounded-3xl p-7">
            <p className="muted-text">Change the website appearance.</p>

            <div className="mt-5 flex flex-wrap gap-3">
              <button type="button" data-act="theme" className="button glass-card px-5 py-3">
                🌙 / ☀️ Toggle theme
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Part A - React: controlled text area and option selection use useState. */}
      {/* Part B - Usability: show the live timer, time goal and completion feedback. */}
      <section className="page" id="p-typing-speed-test">
        <div className="mx-auto max-w-5xl px-6 pt-14 pb-12">
          <a href="#/tools" target="_blank" rel="noopener noreferrer" className="underline text-sm">
            ← Back to Tools
          </a>

          <h1 className="display-font mt-5 text-4xl font-extrabold">
            Typing Speed <span className="gradient-text">Test</span>
          </h1>

          <div className="content-card mt-8 rounded-3xl p-6 sm:p-8">
            <label className="block text-sm font-semibold" htmlFor="typing-option">
              Choose your text length
            </label>

            <select
              id="typing-option"
              className="form-field mt-2"
              value={typingOption}
              onChange={changeTypingOption}
            >
              {typingOptions.map(option => (
                <option key={option.id} value={option.id}>{option.label}</option>
              ))}
            </select>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="glass-card rounded-2xl p-4 text-center">
                <p className="text-xs muted-text">Time elapsed</p>
                <p className="display-font mt-1 text-2xl font-bold tabular-nums">
                  {formatTime(elapsedSeconds)}
                </p>
              </div>

              <div className="glass-card rounded-2xl p-4 text-center">
                <p className="text-xs muted-text">Your goal</p>
                <p className="display-font mt-1 text-2xl font-bold tabular-nums">
                  {formatTime(selectedTypingOption.goal)}
                </p>
                <p className="text-xs muted-text">Finish within this time</p>
              </div>
            </div>

            <p className="mt-5 rounded-2xl bg-black/5 p-4 text-sm leading-7 whitespace-pre-line">
              {selectedTypingOption.text}
            </p>

            <label className="mt-5 block text-sm font-semibold" htmlFor="typing-input">
              Type the text here
            </label>

            <textarea
              id="typing-input"
              className="form-field mt-2"
              rows={typingOption === "one-line" ? 2 : typingOption === "few-lines" ? 4 : 7}
              value={typedText}
              onChange={updateTypedText}
              placeholder="Start typing here..."
              disabled={typingComplete}
            />

            {typingComplete ? (
              <div
                className="mt-5 rounded-2xl p-5"
                style={{ background: "var(--chip)" }}
                role="status"
              >
                <p className="font-semibold">🎉 Completed!</p>
                <p className="mt-1 text-sm">
                  Your typing speed: {typingWpm} words per minute.
                </p>
                <p className="mt-1 text-sm">
                  Time taken: {formatTime(elapsedSeconds)} · Goal:{" "}
                  {elapsedSeconds <= selectedTypingOption.goal ? "Achieved" : "Not achieved"}
                </p>

                <button
                  type="button"
                  className="button gradient-background mt-4 px-5 py-2 text-white"
                  onClick={() => {
                    setTypedText("");
                    setTypingStartedAt(null);
                    setElapsedSeconds(0);
                    setTypingComplete(false);
                  }}
                >
                  Try Again
                </button>
              </div>
            ) : (
              <p className="mt-4 text-sm muted-text" aria-live="polite">
                {typingStartedAt === null
                  ? "The timer starts when you begin typing. You can take the time you need."
                  : elapsedSeconds > selectedTypingOption.goal
                    ? "Your target time has passed, but you can keep typing until the text is complete."
                    : "Keep going — you can do it!"}
              </p>
            )}

            {typingResults.length > 0 && (
              <div className="mt-7">
                <h2 className="display-font text-lg font-bold">Your recent results</h2>

                <div className="mt-3 space-y-2">
                  {typingResults.slice().reverse().map(result => (
                    <div
                      key={result.id}
                      className="glass-card flex flex-wrap justify-between gap-2 rounded-xl p-3 text-sm"
                    >
                      <span>{result.wpm} WPM · {formatTime(result.seconds)}</span>
                      <span className="muted-text">
                        {result.goalAchieved ? "Goal achieved" : "Goal not achieved"} · {result.date}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}