package com.minierp.domain.menu;

import com.minierp.common.api.ApiResponse;
import com.minierp.config.security.CurrentUser;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/menus")
public class MenuController {

    private final MenuService menuService;

    public MenuController(MenuService menuService) {
        this.menuService = menuService;
    }

    @GetMapping("/me")
    public ApiResponse<List<MenuNode>> myMenus() {
        return ApiResponse.ok(menuService.getMyMenus(CurrentUser.get().userId()));
    }
}
