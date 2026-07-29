// Optional Java JDBC report utility. Add mysql-connector-j JAR to the classpath before compiling.
import java.sql.*;
public class AttendanceReport {
  public static void main(String[] args) throws Exception {
    String url = "jdbc:mysql://localhost:3306/attendance_db";
    try (Connection c = DriverManager.getConnection(url, "root", "YOUR_MYSQL_PASSWORD");
         Statement s = c.createStatement();
         ResultSet r = s.executeQuery("SELECT s.roll_no,s.name,COUNT(a.id) total,SUM(a.status='Present') present FROM students s LEFT JOIN attendance a ON s.id=a.student_id GROUP BY s.id")) {
      System.out.printf("%-10s %-20s %-8s %-8s%n", "ROLL", "NAME", "TOTAL", "PRESENT");
      while (r.next()) System.out.printf("%-10s %-20s %-8d %-8d%n", r.getString("roll_no"), r.getString("name"), r.getInt("total"), r.getInt("present"));
    }
  }
}
