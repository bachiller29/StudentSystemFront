import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule } from 'lucide-angular';
import { finalize, timeout } from 'rxjs';

type Student = {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  isRegistered: boolean;
};

@Component({
  selector: 'app-root',
  imports: [FormsModule, LucideAngularModule],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected email = '';
  protected errorMessage = '';
  protected isLoading = true;
  protected isSaving = false;
  protected students: Student[] = [];

  constructor(private readonly http: HttpClient) {
    this.loadStudents();
  }

  protected get registeredCount(): number {
    return this.students.filter((student) => student.isRegistered).length;
  }

  protected get pendingCount(): number {
    return this.students.length - this.registeredCount;
  }

  protected preRegisterStudent(): void {
    if (!this.email) {
      return;
    }

    this.errorMessage = '';
    this.isSaving = true;

    this.http
      .post<Student>('/api/students/pre-register', { email: this.email })
      .pipe(timeout(15000))
      .pipe(finalize(() => (this.isSaving = false)))
      .subscribe({
        next: (student) => {
          this.students = [student, ...this.students];
          this.email = '';
        },
        error: () => {
          this.errorMessage =
            'No se pudo pre-registrar. Verifica que estes usando npm start y que el back siga en https://localhost:7044.';
        },
      });
  }

  protected getFullName(student: Student): string {
    const fullName = [student.firstName, student.lastName].filter(Boolean).join(' ');

    return fullName || 'Pre-registro pendiente';
  }

  private loadStudents(): void {
    this.http
      .get<Student[]>('/api/students')
      .pipe(timeout(15000))
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: (students) => {
          this.students = students;
        },
        error: () => {
          this.errorMessage = 'No se pudo conectar con el backend local.';
        },
      });
  }
}
