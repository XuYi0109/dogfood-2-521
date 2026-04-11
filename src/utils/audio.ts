// 音效管理器 - 使用Web Audio API生成音效
class AudioManager {
  private ctx: AudioContext | null = null
  private enabled = true

  constructor() {
    // 延迟初始化AudioContext，等待用户交互
  }

  private init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)()
    }
    if (this.ctx?.state === 'suspended') {
      this.ctx.resume()
    }
  }

  // 播放正确音效 - 清脆的上升音
  playCorrect() {
    if (!this.enabled) return
    this.init()
    if (!this.ctx) return

    const oscillator = this.ctx.createOscillator()
    const gainNode = this.ctx.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(this.ctx.destination)

    // 清脆的上升音
    oscillator.frequency.setValueAtTime(523.25, this.ctx.currentTime) // C5
    oscillator.frequency.exponentialRampToValueAtTime(1046.5, this.ctx.currentTime + 0.1) // C6

    gainNode.gain.setValueAtTime(0.3, this.ctx.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.15)

    oscillator.start(this.ctx.currentTime)
    oscillator.stop(this.ctx.currentTime + 0.15)
  }

  // 播放错误音效 - 低沉的下降音
  playWrong() {
    if (!this.enabled) return
    this.init()
    if (!this.ctx) return

    const oscillator = this.ctx.createOscillator()
    const gainNode = this.ctx.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(this.ctx.destination)

    // 低沉的下降音
    oscillator.frequency.setValueAtTime(200, this.ctx.currentTime)
    oscillator.frequency.exponentialRampToValueAtTime(100, this.ctx.currentTime + 0.3)

    // 添加一些失真效果
    oscillator.type = 'sawtooth'

    gainNode.gain.setValueAtTime(0.3, this.ctx.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.3)

    oscillator.start(this.ctx.currentTime)
    oscillator.stop(this.ctx.currentTime + 0.3)
  }

  // 播放连击音效 - 快速的上升音阶
  playCombo(combo: number) {
    if (!this.enabled) return
    this.init()
    if (!this.ctx) return

    const baseFreq = 440 // A4
    const notes = [1, 1.25, 1.5, 2] // 大三和弦

    notes.forEach((note, index) => {
      const oscillator = this.ctx!.createOscillator()
      const gainNode = this.ctx!.createGain()

      oscillator.connect(gainNode)
      gainNode.connect(this.ctx!.destination)

      const freq = baseFreq * note * (1 + combo * 0.1)
      oscillator.frequency.setValueAtTime(freq, this.ctx!.currentTime + index * 0.05)

      gainNode.gain.setValueAtTime(0.15, this.ctx!.currentTime + index * 0.05)
      gainNode.gain.exponentialRampToValueAtTime(0.01, this.ctx!.currentTime + index * 0.05 + 0.1)

      oscillator.start(this.ctx!.currentTime + index * 0.05)
      oscillator.stop(this.ctx!.currentTime + index * 0.05 + 0.1)
    })
  }

  // 播放游戏开始音效
  playStart() {
    if (!this.enabled) return
    this.init()
    if (!this.ctx) return

    const notes = [523.25, 659.25, 783.99, 1046.5] // C5, E5, G5, C6

    notes.forEach((freq, index) => {
      const oscillator = this.ctx!.createOscillator()
      const gainNode = this.ctx!.createGain()

      oscillator.connect(gainNode)
      gainNode.connect(this.ctx!.destination)

      oscillator.frequency.setValueAtTime(freq, this.ctx!.currentTime + index * 0.1)

      gainNode.gain.setValueAtTime(0.2, this.ctx!.currentTime + index * 0.1)
      gainNode.gain.exponentialRampToValueAtTime(0.01, this.ctx!.currentTime + index * 0.1 + 0.15)

      oscillator.start(this.ctx!.currentTime + index * 0.1)
      oscillator.stop(this.ctx!.currentTime + index * 0.1 + 0.15)
    })
  }

  // 播放游戏结束音效
  playGameOver() {
    if (!this.enabled) return
    this.init()
    if (!this.ctx) return

    const notes = [523.25, 466.16, 415.3, 349.23] // C5, A#4, G#4, F4

    notes.forEach((freq, index) => {
      const oscillator = this.ctx!.createOscillator()
      const gainNode = this.ctx!.createGain()

      oscillator.connect(gainNode)
      gainNode.connect(this.ctx!.destination)

      oscillator.frequency.setValueAtTime(freq, this.ctx!.currentTime + index * 0.15)

      gainNode.gain.setValueAtTime(0.3, this.ctx!.currentTime + index * 0.15)
      gainNode.gain.exponentialRampToValueAtTime(0.01, this.ctx!.currentTime + index * 0.15 + 0.2)

      oscillator.start(this.ctx!.currentTime + index * 0.15)
      oscillator.stop(this.ctx!.currentTime + index * 0.15 + 0.2)
    })
  }

  // 播放点击音效
  playClick() {
    if (!this.enabled) return
    this.init()
    if (!this.ctx) return

    const oscillator = this.ctx.createOscillator()
    const gainNode = this.ctx.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(this.ctx.destination)

    oscillator.frequency.setValueAtTime(800, this.ctx.currentTime)
    oscillator.type = 'sine'

    gainNode.gain.setValueAtTime(0.1, this.ctx.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.05)

    oscillator.start(this.ctx.currentTime)
    oscillator.stop(this.ctx.currentTime + 0.05)
  }

  // 播放时间警告音效
  playTimeWarning() {
    if (!this.enabled) return
    this.init()
    if (!this.ctx) return

    const oscillator = this.ctx.createOscillator()
    const gainNode = this.ctx.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(this.ctx.destination)

    oscillator.frequency.setValueAtTime(880, this.ctx.currentTime)
    oscillator.type = 'square'

    gainNode.gain.setValueAtTime(0.1, this.ctx.currentTime)
    gainNode.gain.setValueAtTime(0, this.ctx.currentTime + 0.05)
    gainNode.gain.setValueAtTime(0.1, this.ctx.currentTime + 0.1)
    gainNode.gain.setValueAtTime(0, this.ctx.currentTime + 0.15)

    oscillator.start(this.ctx.currentTime)
    oscillator.stop(this.ctx.currentTime + 0.2)
  }

  // 启用/禁用音效
  setEnabled(enabled: boolean) {
    this.enabled = enabled
  }

  isEnabled() {
    return this.enabled
  }
}

// 导出单例
export const audioManager = new AudioManager()
