import { TestBed } from '@angular/core/testing';

import { AssignmentCodeService } from './assignment-code.service';

describe('AssignmentCodeService', () => {
  let service: AssignmentCodeService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AssignmentCodeService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
