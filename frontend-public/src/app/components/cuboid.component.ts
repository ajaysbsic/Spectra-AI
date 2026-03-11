import { Component } from '@angular/core';

@Component({
  selector: 'app-cuboid',
  standalone: true,
  template: `
    <div class="cuboid-container">
      <div class="cuboid">
        <div class="face front"></div>
        <div class="face back"></div>
        <div class="face right"></div>
        <div class="face left"></div>
        <div class="face top"></div>
        <div class="face bottom"></div>
      </div>
    </div>
  `,
  styles: [`
    .cuboid-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 300px;
      perspective: 1000px;
    }

    .cuboid {
      width: 300px;
      height: 100px;
      position: relative;
      transform-style: preserve-3d;
      transform: rotateX(-20deg) rotateY(30deg);
      animation: rotate 12s infinite linear;
    }

    @keyframes rotate {
      from { 
        transform: rotateX(-20deg) rotateY(0deg); 
      }
      to { 
        transform: rotateX(-20deg) rotateY(360deg); 
      }
    }

    .face {
      position: absolute;
      inset: 0;
      margin: auto;
      background: rgba(45, 212, 191, 0.2);
      border: 2px solid rgba(45, 212, 191, 0.6);
      backdrop-filter: blur(10px);
      box-shadow: 0 0 20px rgba(45, 212, 191, 0.3);
    }

    .front,
    .back {
      width: 300px;
      height: 100px;
    }

    .left,
    .right {
      width: 80px;
      height: 100px;
    }

    .top,
    .bottom {
      width: 300px;
      height: 80px;
    }

    .front  { 
      transform: translateZ(40px);
      background: rgba(45, 212, 191, 0.25);
    }
    
    .back   { 
      transform: rotateY(180deg) translateZ(40px);
      background: rgba(45, 212, 191, 0.15);
    }
    
    .right  { 
      transform: rotateY(90deg) translateZ(150px);
      background: rgba(45, 212, 191, 0.2);
    }
    
    .left   { 
      transform: rotateY(-90deg) translateZ(150px);
      background: rgba(45, 212, 191, 0.18);
    }
    
    .top    { 
      transform: rotateX(90deg) translateZ(50px);
      background: rgba(45, 212, 191, 0.3);
      border-color: rgba(45, 212, 191, 0.7);
    }
    
    .bottom { 
      transform: rotateX(-90deg) translateZ(50px);
      background: rgba(99, 228, 255, 0.1);
    }
  `]
})
export class CuboidComponent {}
