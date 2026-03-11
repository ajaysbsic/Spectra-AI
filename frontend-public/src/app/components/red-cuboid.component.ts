import { Component } from '@angular/core';

@Component({
  selector: 'app-red-cuboid',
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
      width: 240px;
      height: 120px;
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
      background: rgba(239, 68, 68, 0.2);
      border: 2px solid rgba(239, 68, 68, 0.7);
      backdrop-filter: blur(10px);
      box-shadow: 0 0 20px rgba(239, 68, 68, 0.35);
    }

    .front,
    .back {
      width: 240px;
      height: 120px;
    }

    .left,
    .right {
      width: 60px;
      height: 120px;
    }

    .top,
    .bottom {
      width: 240px;
      height: 60px;
    }

    .front  {
      transform: translateZ(30px);
      background: rgba(239, 68, 68, 0.25);
    }

    .back   {
      transform: rotateY(180deg) translateZ(30px);
      background: rgba(239, 68, 68, 0.15);
    }

    .right  {
      transform: rotateY(90deg) translateZ(120px);
      background: rgba(239, 68, 68, 0.2);
    }

    .left   {
      transform: rotateY(-90deg) translateZ(120px);
      background: rgba(239, 68, 68, 0.18);
    }

    .top    {
      transform: rotateX(90deg) translateZ(60px);
      background: rgba(239, 68, 68, 0.3);
      border-color: rgba(239, 68, 68, 0.8);
    }

    .bottom {
      transform: rotateX(-90deg) translateZ(60px);
      background: rgba(220, 38, 38, 0.15);
    }
  `]
})
export class RedCuboidComponent {}
