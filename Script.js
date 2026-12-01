// Load student records and shared attendance state from localStorage
let students = JSON.parse(localStorage.getItem("students")) || [];
let attendanceRecords = JSON.parse(localStorage.getItem("attendanceRecords")) || {};
let legacyWorkingDays = parseInt(localStorage.getItem("workingDays"), 10) || 0;

let recordedWorkingDays = Object.keys(attendanceRecords).length;
let workingDays = Math.max(legacyWorkingDays, recordedWorkingDays);

// Migrate saved records and ensure every student is linked to the shared total
students.forEach(student => {
    student.present = parseInt(student.present, 10) || 0;
    student.absent = parseInt(student.absent, 10) || 0;
    student.attendanceByDate = student.attendanceByDate || {};
    workingDays = Math.max(workingDays, student.present + student.absent);
});

// Save student records
function saveStudents() {
    localStorage.setItem("students", JSON.stringify(students));
    localStorage.setItem("attendanceRecords", JSON.stringify(attendanceRecords));
    localStorage.setItem("workingDays", workingDays.toString());
}

function getSelectedDate() {
    let dateInput = document.getElementById("attendanceDate");
    return dateInput && dateInput.value
        ? dateInput.value
        : new Date().toISOString().split("T")[0];
}

// Add a new student
function addStudent() {
    let rollNo = document.getElementById("rollNo").value.trim();
    let name = document.getElementById("studentName").value.trim();
    let studentClass = document.getElementById("studentClass").value.trim();

    if (rollNo === "" || name === "" || studentClass === "") {
        alert("Please fill all student details!");
        return;
    }

    // Check duplicate roll number
    let exists = students.some(student => student.rollNo === rollNo);

    if (exists) {
        alert("This Roll Number already exists!");
        return;
    }

    let student = {
        rollNo: rollNo,
        name: name,
        studentClass: studentClass,
        present: 0,
        absent: 0,
        attendanceByDate: {}
    };

    students.push(student);

    saveStudents();
    displayStudents();

    // Clear input fields
    document.getElementById("rollNo").value = "";
    document.getElementById("studentName").value = "";
    document.getElementById("studentClass").value = "";

    alert("Student added successfully!");
}

// Mark attendance
function markAttendance(index, status) {
    let date = getSelectedDate();
    let student = students[index];
    let previousStatus = student.attendanceByDate[date];

    if (previousStatus === status) {
        alert(`${student.name} is already marked ${status.toLowerCase()} for ${date}.`);
        return;
    }

    if (previousStatus === "Present") {
        student.present--;
    } else if (previousStatus === "Absent") {
        student.absent--;
    }

    if (status === "Present") {
        student.present++;
    } else if (status === "Absent") {
        student.absent++;
    }

    student.attendanceByDate[date] = status;
    attendanceRecords[date] = true;
    workingDays = Math.max(
        workingDays,
        Object.keys(attendanceRecords).length,
        student.present + student.absent
    );
    localStorage.setItem("workingDays", workingDays.toString());

    saveStudents();
    displayStudents();
}

// Delete student
function deleteStudent(index) {
    if (confirm("Are you sure you want to delete this student?")) {
        students.splice(index, 1);
        saveStudents();
        displayStudents();
    }
}

// Display student records
function displayStudents() {
    let table = document.getElementById("studentTable");

    table.innerHTML = "";

    students.forEach((student, index) => {
        let total = workingDays;

        let percentage = total > 0
            ? ((student.present / total) * 100).toFixed(2)
            : "0.00";

        let row = `
            <tr>
                <td>${student.rollNo}</td>
                <td>${student.name}</td>
                <td>${student.studentClass}</td>
                <td>${student.present}</td>
                <td>${student.absent}</td>
                <td>${total}</td>
                <td>${percentage}%</td>
                <td>
                    <button onclick="markAttendance(${index}, 'Present')">
                        Present
                    </button>

                    <button onclick="markAttendance(${index}, 'Absent')">
                        Absent
                    </button>

                    <button onclick="deleteStudent(${index})">
                        Delete
                    </button>
                </td>
            </tr>
        `;

        table.innerHTML += row;
    });
}

// Generate attendance report
function generateReport() {
    let report = document.getElementById("report");

    if (students.length === 0) {
        report.innerHTML = "No student records available!";
        return;
    }

    let totalStudents = students.length;
    let totalPresent = 0;
    let totalAbsent = 0;

    students.forEach(student => {
        totalPresent += student.present;
        totalAbsent += student.absent;
    });

    let totalAttendance = totalStudents * workingDays;

    let overallPercentage = totalAttendance > 0
        ? ((totalPresent / totalAttendance) * 100).toFixed(2)
        : "0.00";

    report.innerHTML = `
        <h3>Attendance Summary</h3>
        <p>Total Students: ${totalStudents}</p>
        <p>Working Days: ${workingDays}</p>
        <p>Total Present Records: ${totalPresent}</p>
        <p>Total Absent Records: ${totalAbsent}</p>
        <p>Overall Attendance: ${overallPercentage}%</p>
    `;
}

// Set today's date and display saved students when page loads
let attendanceDateInput = document.getElementById("attendanceDate");
if (attendanceDateInput) {
    attendanceDateInput.value = new Date().toISOString().split("T")[0];
}

saveStudents();
displayStudents();