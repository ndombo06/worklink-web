import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common'; // Import CommonModule

@Component({
  selector: 'app-multi-input',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule], // Add CommonModule here
  template: `
    <h2>Enter Multiple Strings</h2>
    <form [formGroup]="form" (ngSubmit)="onSubmit()">
      <div formArrayName="inputs">
        <div
          *ngFor="let control of inputs.controls; let i = index"
          [formGroupName]="i"
          style="margin-bottom: 8px;"
        >
          <label for="input{{ i }}">Input {{ i + 1 }}:</label>
          <input style="min-width: 20px;"
            type="text"
            id="input{{ i }}"
            formControlName="value"
            placeholder="Enter a string"
          />
        </div>
      </div>
      <button type="button" (click)="addInput()">Add Another Input</button> 
    </form>

    <div *ngIf="submitted" style="margin-top: 20px;">
      <h3>Submitted Strings</h3>
      <ul>
        <li *ngFor="let str of submittedValues">{{ str }}</li>
      </ul>
    </div>
  `
})
export class MultiInputComponent implements OnInit {
  form: FormGroup;
  submitted: boolean = false;
  submittedValues: string[] = [];

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    // Initialize the form with one input group
    this.form = this.fb.group({
      inputs: this.fb.array([this.createInputGroup()])
    });
  }

  // Creates a FormGroup for one input item.
  createInputGroup(): FormGroup {
    return this.fb.group({
      value: ['', Validators.required]
    });
  }

  // Getter for easy access to the inputs FormArray.
  get inputs(): FormArray {
    return this.form.get('inputs') as FormArray;
  }

  // Adds a new FormGroup (input) to the FormArray.
  addInput(): void {
    this.inputs.push(this.createInputGroup());
  }

  onSubmit(): void {
    if (this.form.valid) {
      // Retrieve the string values from each input group in the FormArray.
      this.submittedValues = this.inputs.controls.map(
        control => control.get('value')?.value
      );
      this.submitted = true;
    }
  }
}