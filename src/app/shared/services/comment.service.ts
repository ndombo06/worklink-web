import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Comment } from './types';

@Injectable({
  providedIn: 'root'
})
export class CommentService {
  private comments = new BehaviorSubject<Comment[]>([]);
  comments$ = this.comments.asObservable();

   // ✅ Method to update comments
   updateComments(newComments: Comment[]) {
    this.comments.next(newComments); // ✅ Now you can use .next()
  }


  addComment(x: number, y: number, text: string) {
    const newComment: Comment = {
      id: Date.now(),
      x,
      y,
      text,
      timestamp: new Date()
    };

    this.comments.next([...this.comments.value, newComment]);
  }

  deleteComment(id: number) {
    const updatedComments = this.comments.value.filter(comment => comment.id !== id);
    this.comments.next(updatedComments);
  }
}
