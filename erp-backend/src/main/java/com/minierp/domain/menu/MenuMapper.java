package com.minierp.domain.menu;

import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface MenuMapper {

    List<MenuRow> findMenusByUserId(@Param("userId") String userId);
}
