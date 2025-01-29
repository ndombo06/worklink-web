export interface Comment {
  id: number;
  x: number;
  y: number;
  text: string;
  charge?: number; // Optional initially, but editable by the user
  timestamp: Date;
}
