if (typeof Promise !== "undefined" && !Promise.prototype.finally) {
  Promise.prototype.finally = function(callback) {
    const promise = this.constructor;
    return this.then(
      (value) => promise.resolve(callback()).then(() => value),
      (reason) => promise.resolve(callback()).then(() => {
        throw reason;
      })
    );
  };
}
;
if (typeof uni !== "undefined" && uni && uni.requireGlobal) {
  const global = uni.requireGlobal();
  ArrayBuffer = global.ArrayBuffer;
  Int8Array = global.Int8Array;
  Uint8Array = global.Uint8Array;
  Uint8ClampedArray = global.Uint8ClampedArray;
  Int16Array = global.Int16Array;
  Uint16Array = global.Uint16Array;
  Int32Array = global.Int32Array;
  Uint32Array = global.Uint32Array;
  Float32Array = global.Float32Array;
  Float64Array = global.Float64Array;
  BigInt64Array = global.BigInt64Array;
  BigUint64Array = global.BigUint64Array;
}
;
if (uni.restoreGlobal) {
  uni.restoreGlobal(Vue, weex, plus, setTimeout, clearTimeout, setInterval, clearInterval);
}
(function(vue) {
  "use strict";
  function formatAppLog(type, filename, ...args) {
    if (uni.__log__) {
      uni.__log__(type, filename, ...args);
    } else {
      console[type].apply(console, [...args, filename]);
    }
  }
  const _export_sfc = (sfc, props) => {
    const target = sfc.__vccOpts || sfc;
    for (const [key, val] of props) {
      target[key] = val;
    }
    return target;
  };
  const _sfc_main$5 = {
    data() {
      return {
        devices: [],
        searching: false,
        localIp: "",
        // 添加局域网IP数据
        localNetworkIp: "",
        // 添加网关IP数据
        gatewayIp: "",
        // 添加宿主机IP数据
        hostIp: "",
        userInfo: {
          name: "",
          identity: ""
        }
      };
    },
    methods: {
      startSearch() {
        this.searching = true;
        this.devices = [];
        const userInfo = uni.getStorageSync("userInfo") || {};
        this.userInfo = userInfo;
        uni.request({
          url: "https://httpbin.org/ip",
          success: (res) => {
            if (res.data && res.data.origin) {
              this.localIp = res.data.origin.split(",")[0].trim();
            } else {
              this.localIp = "";
            }
          },
          fail: () => {
            this.localIp = "";
          }
        });
        try {
          this.localNetworkIp = this.getWifiIp();
        } catch (e) {
          formatAppLog("log", "at pages/tabber/index/index.vue:91", "获取局域网IP异常:", e);
          this.getLocalNetworkIp();
        }
        try {
          this.gatewayIp = this.getGatewayIp();
        } catch (e) {
          formatAppLog("log", "at pages/tabber/index/index.vue:106", "获取网关IP异常:", e);
          this.gatewayIp = "无法获取";
        }
        try {
          this.hostIp = this.getHostIp();
        } catch (e) {
          formatAppLog("log", "at pages/tabber/index/index.vue:116", "获取宿主机IP异常:", e);
          this.hostIp = "无法获取";
        }
        this.scanWifiDevices();
        setTimeout(() => {
          this.devices.push({
            name: "测试设备",
            ip: "192.168.1.100",
            online: true
          });
          this.searching = false;
        }, 1e3);
      },
      // 新增方法：获取局域网IP
      getLocalNetworkIp() {
        try {
          const systemInfo = uni.getSystemInfoSync();
          if (systemInfo.networkInfo && systemInfo.networkInfo.ipAddress) {
            this.localNetworkIp = systemInfo.networkInfo.ipAddress;
          } else {
            this.localNetworkIp = "无法获取";
          }
        } catch (e) {
          formatAppLog("log", "at pages/tabber/index/index.vue:149", "获取系统信息失败:", e);
          this.localNetworkIp = "无法获取";
        }
      },
      // 添加新的获取WiFi IP函数
      getWifiIp() {
        try {
          const MainActivity = plus.android.runtimeMainActivity();
          const Context = plus.android.importClass("android.content.Context");
          plus.android.importClass("android.net.wifi.WifiManager");
          plus.android.importClass("android.net.wifi.WifiInfo");
          plus.android.importClass("android.net.wifi.ScanResult");
          plus.android.importClass("java.util.ArrayList");
          const wifiManager = MainActivity.getSystemService(Context.WIFI_SERVICE);
          const wifiInfo = wifiManager.getConnectionInfo();
          const ipAddress = wifiInfo.getIpAddress();
          const wifiIp = (ipAddress & 255) + "." + (ipAddress >> 8 & 255) + "." + (ipAddress >> 16 & 255) + "." + (ipAddress >> 24 & 255);
          return wifiIp;
        } catch (e) {
          formatAppLog("error", "at pages/tabber/index/index.vue:169", "获取WiFi IP失败:", e);
          return "无法获取";
        }
      },
      getGatewayIp() {
        try {
          const MainActivity = plus.android.runtimeMainActivity();
          const Context = plus.android.importClass("android.content.Context");
          const WifiManager = plus.android.importClass("android.net.wifi.WifiManager");
          const wifiManager = MainActivity.getSystemService(Context.WIFI_SERVICE);
          const wifiInfo = wifiManager.getConnectionInfo();
          if (wifiInfo.getNetworkId() === -1) {
            return "WiFi未连接";
          }
          const dhcpInfo = wifiManager.getDhcpInfo();
          if (dhcpInfo.gateway === 0) {
            return "无法获取网关IP";
          }
          const gatewayIp = (dhcpInfo.gateway & 255) + "." + (dhcpInfo.gateway >> 8 & 255) + "." + (dhcpInfo.gateway >> 16 & 255) + "." + (dhcpInfo.gateway >> 24 & 255);
          return gatewayIp;
        } catch (e) {
          formatAppLog("error", "at pages/tabber/index/index.vue:200", "获取网关IP失败:", e);
          return "无法获取";
        }
      },
      // 添加获取宿主机IP的方法
      getHostIp() {
        try {
          const NetworkInterface = plus.android.importClass("java.net.NetworkInterface");
          const InetAddress = plus.android.importClass("java.net.InetAddress");
          const interfaces = NetworkInterface.getNetworkInterfaces();
          if (interfaces && typeof interfaces.hasMoreElements === "function") {
            while (interfaces.hasMoreElements()) {
              const networkInterface = interfaces.nextElement();
              const addresses = networkInterface.getInetAddresses();
              if (addresses && typeof addresses.hasMoreElements === "function") {
                while (addresses.hasMoreElements()) {
                  const address = addresses.nextElement();
                  if (!address.isLoopbackAddress() && !address.isLinkLocalAddress() && address.isSiteLocalAddress()) {
                    const ipHostAddress = address.getHostAddress();
                    return ipHostAddress;
                  }
                }
              }
            }
          } else {
            const Collections = plus.android.importClass("java.util.Collections");
            const List = plus.android.importClass("java.util.List");
            let interfaceList = null;
            if (interfaces instanceof List) {
              interfaceList = interfaces;
            } else {
              try {
                interfaceList = Collections.list(interfaces);
              } catch (e) {
                formatAppLog("log", "at pages/tabber/index/index.vue:246", "无法转换为List:", e);
              }
            }
            if (interfaceList) {
              for (let i = 0; i < interfaceList.size(); i++) {
                const networkInterface = interfaceList.get(i);
                const addresses = networkInterface.getInetAddresses();
                if (addresses && typeof addresses.hasMoreElements === "function") {
                  while (addresses.hasMoreElements()) {
                    const address = addresses.nextElement();
                    if (!address.isLoopbackAddress() && !address.isLinkLocalAddress() && address.isSiteLocalAddress()) {
                      const ipHostAddress = address.getHostAddress();
                      return ipHostAddress;
                    }
                  }
                } else if (addresses) {
                  try {
                    const addressList = Collections.list(addresses);
                    for (let j = 0; j < addressList.size(); j++) {
                      const address = addressList.get(j);
                      if (!address.isLoopbackAddress() && !address.isLinkLocalAddress() && address.isSiteLocalAddress()) {
                        const ipHostAddress = address.getHostAddress();
                        return ipHostAddress;
                      }
                    }
                  } catch (addrErr) {
                    formatAppLog("log", "at pages/tabber/index/index.vue:275", "处理地址列表时出错:", addrErr);
                  }
                }
              }
            }
          }
          return "无法获取";
        } catch (e) {
          formatAppLog("error", "at pages/tabber/index/index.vue:283", "获取宿主机IP失败:", e);
          return "无法获取";
        }
      },
      // 添加扫描WiFi设备的方法
      scanWifiDevices() {
        try {
          const MainActivity = plus.android.runtimeMainActivity();
          const Context = plus.android.importClass("android.content.Context");
          const WifiManager = plus.android.importClass("android.net.wifi.WifiManager");
          plus.android.importClass("java.util.List");
          const wifiManager = MainActivity.getSystemService(Context.WIFI_SERVICE);
          if (!wifiManager.isWifiEnabled()) {
            wifiManager.setWifiEnabled(true);
          }
          wifiManager.startScan();
          const scanResults = wifiManager.getScanResults();
          this.devices = [];
          for (let i = 0; i < scanResults.size(); i++) {
            const scanResult = scanResults.get(i);
            this.devices.push({
              name: scanResult.SSID,
              ip: "未知",
              // WiFi扫描结果不包含IP地址
              online: true,
              signal: scanResult.level
            });
          }
        } catch (e) {
          formatAppLog("error", "at pages/tabber/index/index.vue:327", "扫描WiFi设备失败:", e);
        }
      }
    }
  };
  function _sfc_render$4(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view", { class: "container" }, [
      vue.createElementVNode("view", { class: "header" }, [
        vue.createElementVNode("h2", null, "WiFi设备搜索"),
        $data.userInfo.name ? (vue.openBlock(), vue.createElementBlock("view", {
          key: 0,
          class: "user-info"
        }, [
          vue.createElementVNode(
            "text",
            { class: "user-text" },
            "用户: " + vue.toDisplayString($data.userInfo.name) + " (" + vue.toDisplayString($data.userInfo.identity) + ")",
            1
            /* TEXT */
          ),
          vue.createElementVNode(
            "text",
            { class: "ip-text" },
            "本机IP: " + vue.toDisplayString($data.localIp || "获取失败"),
            1
            /* TEXT */
          ),
          $data.localNetworkIp ? (vue.openBlock(), vue.createElementBlock(
            "text",
            {
              key: 0,
              class: "ip-text"
            },
            "局域网IP: " + vue.toDisplayString($data.localNetworkIp),
            1
            /* TEXT */
          )) : vue.createCommentVNode("v-if", true),
          vue.createCommentVNode(" 添加显示主机IP（路由器IP） "),
          $data.gatewayIp ? (vue.openBlock(), vue.createElementBlock(
            "text",
            {
              key: 1,
              class: "ip-text"
            },
            "主机IP: " + vue.toDisplayString($data.gatewayIp),
            1
            /* TEXT */
          )) : vue.createCommentVNode("v-if", true),
          vue.createCommentVNode(" 添加显示宿主机IP "),
          $data.hostIp ? (vue.openBlock(), vue.createElementBlock(
            "text",
            {
              key: 2,
              class: "ip-text"
            },
            "局域网宿主机IP: " + vue.toDisplayString($data.hostIp),
            1
            /* TEXT */
          )) : vue.createCommentVNode("v-if", true)
        ])) : vue.createCommentVNode("v-if", true),
        vue.createElementVNode("view", { class: "search-section" }, [
          vue.createElementVNode("button", {
            onClick: _cache[0] || (_cache[0] = (...args) => $options.startSearch && $options.startSearch(...args)),
            disabled: $data.searching
          }, vue.toDisplayString($data.searching ? "搜索中..." : "搜索设备"), 9, ["disabled"])
        ])
      ]),
      $data.devices.length > 0 ? (vue.openBlock(), vue.createElementBlock("view", {
        key: 0,
        class: "device-list"
      }, [
        vue.createElementVNode(
          "h3",
          null,
          "发现的设备 (" + vue.toDisplayString($data.devices.length) + "台)",
          1
          /* TEXT */
        ),
        (vue.openBlock(true), vue.createElementBlock(
          vue.Fragment,
          null,
          vue.renderList($data.devices, (device, index) => {
            return vue.openBlock(), vue.createElementBlock("view", {
              class: "device-item",
              key: index
            }, [
              vue.createElementVNode("view", { class: "device-info" }, [
                vue.createElementVNode(
                  "text",
                  { class: "device-name" },
                  vue.toDisplayString(device.name || "未知设备"),
                  1
                  /* TEXT */
                ),
                vue.createElementVNode(
                  "text",
                  { class: "device-ip" },
                  vue.toDisplayString(device.ip),
                  1
                  /* TEXT */
                )
              ]),
              vue.createElementVNode("view", { class: "device-status" }, [
                vue.createElementVNode(
                  "text",
                  {
                    class: vue.normalizeClass(["status", device.online ? "online" : "offline"])
                  },
                  vue.toDisplayString(device.online ? "在线" : "离线"),
                  3
                  /* TEXT, CLASS */
                )
              ])
            ]);
          }),
          128
          /* KEYED_FRAGMENT */
        ))
      ])) : (vue.openBlock(), vue.createElementBlock("view", {
        key: 1,
        class: "empty-state"
      }, [
        !$data.searching ? (vue.openBlock(), vue.createElementBlock("text", { key: 0 }, "点击上方按钮搜索同WiFi下的设备")) : (vue.openBlock(), vue.createElementBlock("text", { key: 1 }, "正在搜索设备中..."))
      ]))
    ]);
  }
  const PagesTabberIndexIndex = /* @__PURE__ */ _export_sfc(_sfc_main$5, [["render", _sfc_render$4], ["__file", "C:/Users/moew726/Documents/HBuilderProjects/wifi/pages/tabber/index/index.vue"]]);
  const _sfc_main$4 = {
    data() {
      return {
        identityOptions: [
          ["校长", "主任", "老师", "学生"]
        ],
        selectedIdentityIndex: [0],
        // 添加 submitted 状态和 userInfo 数据
        submitted: false,
        userInfo: {
          name: "",
          identity: ""
        }
      };
    },
    methods: {
      bindPickerChange(e) {
        this.selectedIdentityIndex = e.detail.value;
      },
      getSelectedIdentity() {
        return this.identityOptions[0][this.selectedIdentityIndex[0]] || "请选择身份";
      },
      formSubmit: function(e) {
        formatAppLog("log", "at pages/tabber/setting/setting.vue:66", "form发生了submit事件，携带数据为：" + JSON.stringify(e.detail.value));
        var formdata = e.detail.value;
        if (!formdata.name) {
          uni.showModal({
            content: "请输入姓名",
            showCancel: false
          });
          return;
        }
        if (!formdata.identity) {
          uni.showModal({
            content: "请选择身份",
            showCancel: false
          });
          return;
        }
        this.userInfo.name = formdata.name;
        this.userInfo.identity = this.getSelectedIdentity();
        this.submitted = true;
        uni.setStorageSync("userInfo", this.userInfo);
        uni.showModal({
          content: "表单数据内容：" + JSON.stringify(formdata),
          showCancel: false
        });
      },
      formReset: function(e) {
        formatAppLog("log", "at pages/tabber/setting/setting.vue:100", "清空数据");
        this.selectedIdentityIndex = [0];
      },
      // 添加重新编辑方法
      editInfo() {
        this.submitted = false;
      }
    }
  };
  function _sfc_render$3(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view", null, [
      vue.createCommentVNode(" 表单提交后显示用户信息 "),
      $data.submitted ? (vue.openBlock(), vue.createElementBlock("view", {
        key: 0,
        class: "user-info"
      }, [
        vue.createElementVNode("view", { class: "info-item" }, [
          vue.createElementVNode("label", null, "姓名："),
          vue.createElementVNode(
            "text",
            null,
            vue.toDisplayString($data.userInfo.name),
            1
            /* TEXT */
          )
        ]),
        vue.createElementVNode("view", { class: "info-item" }, [
          vue.createElementVNode("label", null, "身份："),
          vue.createElementVNode(
            "text",
            null,
            vue.toDisplayString($data.userInfo.identity),
            1
            /* TEXT */
          )
        ]),
        vue.createElementVNode("view", { class: "form-item" }, [
          vue.createElementVNode("button", {
            onClick: _cache[0] || (_cache[0] = (...args) => $options.editInfo && $options.editInfo(...args))
          }, "重新编辑")
        ])
      ])) : (vue.openBlock(), vue.createElementBlock(
        vue.Fragment,
        { key: 1 },
        [
          vue.createCommentVNode(" 表单 "),
          vue.createElementVNode(
            "form",
            {
              onSubmit: _cache[2] || (_cache[2] = (...args) => $options.formSubmit && $options.formSubmit(...args)),
              onReset: _cache[3] || (_cache[3] = (...args) => $options.formReset && $options.formReset(...args))
            },
            [
              vue.createElementVNode("view", { class: "form-item" }, [
                vue.createElementVNode("label", null, "姓名："),
                vue.createElementVNode("input", {
                  type: "text",
                  name: "name",
                  placeholder: "请输入姓名"
                })
              ]),
              vue.createElementVNode("view", { class: "form-item" }, [
                vue.createElementVNode("label", null, "身份："),
                vue.createElementVNode("picker", {
                  mode: "multiSelector",
                  name: "identity",
                  range: $data.identityOptions,
                  onChange: _cache[1] || (_cache[1] = (...args) => $options.bindPickerChange && $options.bindPickerChange(...args))
                }, [
                  vue.createElementVNode(
                    "view",
                    { class: "picker" },
                    vue.toDisplayString($options.getSelectedIdentity()),
                    1
                    /* TEXT */
                  )
                ], 40, ["range"])
              ]),
              vue.createElementVNode("view", { class: "uni-btn-v" }, [
                vue.createElementVNode("button", { "form-type": "submit" }, "提交"),
                vue.createElementVNode("button", {
                  type: "default",
                  "form-type": "reset"
                }, "重置")
              ])
            ],
            32
            /* NEED_HYDRATION */
          )
        ],
        2112
        /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
      ))
    ]);
  }
  const PagesTabberSettingSetting = /* @__PURE__ */ _export_sfc(_sfc_main$4, [["render", _sfc_render$3], ["__file", "C:/Users/moew726/Documents/HBuilderProjects/wifi/pages/tabber/setting/setting.vue"]]);
  const _sfc_main$3 = {
    data() {
      return {
        title: "textarea",
        sendText: "",
        receivedText: ""
      };
    },
    methods: {
      bindTextAreaInput: function(e) {
        this.sendText = e.detail.value;
      },
      handleSend: function() {
        const userInfo = uni.getStorageSync("userInfo") || {};
        const userName = userInfo.name || "未知用户";
        const userRole = userInfo.identity || "未知身份";
        const sendPackage = {
          userName,
          userRole,
          message: this.sendText,
          timestamp: (/* @__PURE__ */ new Date()).toISOString()
        };
        this.receivedText = JSON.stringify(sendPackage, null, 2);
        formatAppLog("log", "at pages/tabber/wifiTransmit/wifiTransmit.vue:49", "发送的数据包：", sendPackage);
      }
    }
  };
  function _sfc_render$2(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view", null, [
      vue.createElementVNode("view", { class: "uni-title uni-common-pl" }, "发送区"),
      vue.createElementVNode("view", { class: "textarea-wrapper" }, [
        vue.createElementVNode("view", { class: "textarea-container" }, [
          vue.createElementVNode("textarea", {
            class: "textarea",
            value: $data.sendText,
            onInput: _cache[0] || (_cache[0] = (...args) => $options.bindTextAreaInput && $options.bindTextAreaInput(...args)),
            "placeholder-style": "color:#FFF",
            placeholder: "占位符字体是红色的"
          }, null, 40, ["value"])
        ]),
        vue.createElementVNode("button", {
          class: "textarea_btn",
          onClick: _cache[1] || (_cache[1] = (...args) => $options.handleSend && $options.handleSend(...args))
        }, "提交")
      ]),
      vue.createCommentVNode(" 新增用于显示发送数据的textarea "),
      vue.createElementVNode("view", { class: "uni-title uni-common-pl" }, "接收区"),
      vue.createElementVNode("view", { class: "textarea-wrapper" }, [
        vue.createElementVNode("textarea", {
          class: "textarea",
          value: $data.receivedText,
          readonly: "",
          "placeholder-style": "color:#FFF",
          placeholder: "发送的数据将显示在这里"
        }, null, 8, ["value"])
      ])
    ]);
  }
  const PagesTabberWifiTransmitWifiTransmit = /* @__PURE__ */ _export_sfc(_sfc_main$3, [["render", _sfc_render$2], ["__file", "C:/Users/moew726/Documents/HBuilderProjects/wifi/pages/tabber/wifiTransmit/wifiTransmit.vue"]]);
  const _sfc_main$2 = {
    data() {
      return {
        // 好友列表数据，包含一个测试项
        friends: [
          {
            name: "张三",
            position: "老师"
          }
        ]
      };
    },
    methods: {}
  };
  function _sfc_render$1(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view", null, [
      vue.createCommentVNode(" 好友列表 "),
      vue.createElementVNode("view", { class: "friends-list" }, [
        (vue.openBlock(true), vue.createElementBlock(
          vue.Fragment,
          null,
          vue.renderList($data.friends, (friend, index) => {
            return vue.openBlock(), vue.createElementBlock("view", {
              class: "friend-item",
              key: index
            }, [
              vue.createElementVNode("view", { class: "friend-info" }, [
                vue.createElementVNode(
                  "text",
                  { class: "friend-name" },
                  vue.toDisplayString(friend.name),
                  1
                  /* TEXT */
                ),
                vue.createElementVNode(
                  "text",
                  { class: "friend-position" },
                  vue.toDisplayString(friend.position),
                  1
                  /* TEXT */
                )
              ])
            ]);
          }),
          128
          /* KEYED_FRAGMENT */
        ))
      ])
    ]);
  }
  const PagesTabberFriendsFriends = /* @__PURE__ */ _export_sfc(_sfc_main$2, [["render", _sfc_render$1], ["__file", "C:/Users/moew726/Documents/HBuilderProjects/wifi/pages/tabber/friends/friends.vue"]]);
  const _sfc_main$1 = {
    data() {
      return {};
    },
    methods: {}
  };
  function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view");
  }
  const PagesTabberNfcNfc = /* @__PURE__ */ _export_sfc(_sfc_main$1, [["render", _sfc_render], ["__file", "C:/Users/moew726/Documents/HBuilderProjects/wifi/pages/tabber/nfc/nfc.vue"]]);
  __definePage("pages/tabber/index/index", PagesTabberIndexIndex);
  __definePage("pages/tabber/setting/setting", PagesTabberSettingSetting);
  __definePage("pages/tabber/wifiTransmit/wifiTransmit", PagesTabberWifiTransmitWifiTransmit);
  __definePage("pages/tabber/friends/friends", PagesTabberFriendsFriends);
  __definePage("pages/tabber/nfc/nfc", PagesTabberNfcNfc);
  const _sfc_main = {
    onLaunch: function() {
      formatAppLog("warn", "at App.vue:4", "当前组件仅支持 uni_modules 目录结构 ，请升级 HBuilderX 到 3.1.0 版本以上！");
      formatAppLog("log", "at App.vue:5", "App Launch");
    },
    onShow: function() {
      formatAppLog("log", "at App.vue:8", "App Show");
    },
    onHide: function() {
      formatAppLog("log", "at App.vue:11", "App Hide");
    }
  };
  const App = /* @__PURE__ */ _export_sfc(_sfc_main, [["__file", "C:/Users/moew726/Documents/HBuilderProjects/wifi/App.vue"]]);
  function createApp() {
    const app = vue.createVueApp(App);
    return {
      app
    };
  }
  const { app: __app__, Vuex: __Vuex__, Pinia: __Pinia__ } = createApp();
  uni.Vuex = __Vuex__;
  uni.Pinia = __Pinia__;
  __app__.provide("__globalStyles", __uniConfig.styles);
  __app__._component.mpType = "app";
  __app__._component.render = () => {
  };
  __app__.mount("#app");
})(Vue);
