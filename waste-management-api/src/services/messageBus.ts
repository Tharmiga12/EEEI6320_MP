import { AgentMessage } from "../types";

export class MessageBus {
  private messages: AgentMessage[] = [];

  send(message: AgentMessage): void {
    this.messages.push(message);
  }

  getMessages(): AgentMessage[] {
    return [...this.messages];
  }
}