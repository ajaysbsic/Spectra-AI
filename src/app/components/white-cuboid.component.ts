import { Component } from '@angular/core';

@Component({
  selector: 'app-white-cuboid',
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
      width: 144px;
      height: 72px;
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
      background: rgba(255, 255, 255, 0.18);
      border: 2px solid rgba(255, 255, 255, 0.7);
      backdrop-filter: blur(10px);
      box-shadow: 0 0 14px rgba(255, 255, 255, 0.25);
    }

    .front,
    .back {
      width: 144px;
      height: 72px;
    }

    .left,
    .right {
      width: 36px;
      height: 72px;
    }

    .top,
    .bottom {
      width: 144px;
      height: 36px;
    }

    .front  {
      transform: translateZ(18px);
      background: rgba(255, 255, 255, 0.22);
    }

    .back   {
      transform: rotateY(180deg) translateZ(18px);
      background: rgba(255, 255, 255, 0.14);
    }

    .right  {
      transform: rotateY(90deg) translateZ(72px);
      background: rgba(255, 255, 255, 0.18);
    }

    .left   {
      transform: rotateY(-90deg) translateZ(72px);
      background: rgba(255, 255, 255, 0.16);
    }

    .top    {
      transform: rotateX(90deg) translateZ(36px);
      background: rgba(255, 255, 255, 0.26);
    }

    .bottom {
      transform: rotateX(-90deg) translateZ(36px);
      background: rgba(255, 255, 255, 0.12);
    }
  `]
})
export class WhiteCuboidComponent {}
