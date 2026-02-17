import React, { Component } from 'react';

export default class Counter extends Component {
  constructor() {
    super();
    this.state = {
      count: 0
    };
  }

  // Using arrow function (no need to bind in constructor)
  increment = () => {
    this.setState(
      prevState => ({
        count: prevState.count + 1
      }),
      () => {
        console.log("callback value", this.state.count);
      }
    );
    console.log("outside setState", this.state.count);
  };

  render() {
    return (
      <div>
        count = {this.state.count}
        <br /><br />
        <button onClick={this.increment}>Increment</button>
      </div>
    );
  }
}
